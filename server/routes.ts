import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { 
  insertClientSchema, 
  insertProjectSchema, 
  insertProductSchema,
  insertPackagingSchema,
  insertIngredientSchema,
  insertFormulaSchema,
  insertFormulaIngredientSchema,
  insertDesignSchema,
  insertAnvisaNotificationSchema,
  insertProductionRecordSchema,
  insertLabelingRecordSchema,
  insertShippingRecordSchema,
  insertCommentSchema,
  insertNotificationSchema
} from "@shared/schema";

// Middleware to check if user is authenticated
function isAuthenticated(req: any, res: any, next: any) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: "Não autenticado" });
}

// Middleware to check if user has required role
function hasRole(roles: string[]) {
  return (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Não autenticado" });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Acesso não autorizado" });
    }
    
    next();
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Set up authentication routes
  setupAuth(app);

  // Users
  app.get(
    "/api/users", 
    isAuthenticated, 
    hasRole(["ADMIN", "PROJECT_MANAGER"]),
    async (req, res) => {
      try {
        const users = await storage.listUsers();
        res.json(users.map(user => {
          // Remove password from response
          const { password, ...userWithoutPassword } = user;
          return userWithoutPassword;
        }));
      } catch (error) {
        res.status(500).json({ message: "Erro ao listar usuários" });
      }
    }
  );

  // Clients
  app.get(
    "/api/clients", 
    isAuthenticated, 
    async (req, res) => {
      try {
        const clients = await storage.listClients();
        res.json(clients);
      } catch (error) {
        res.status(500).json({ message: "Erro ao listar clientes" });
      }
    }
  );

  app.post(
    "/api/clients", 
    isAuthenticated,
    hasRole(["ADMIN", "PROJECT_MANAGER", "SELLER"]),
    async (req, res) => {
      try {
        const clientData = insertClientSchema.parse(req.body);
        const client = await storage.createClient(clientData);
        res.status(201).json(client);
      } catch (error: any) {
        if (error.name === "ZodError") {
          return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
        }
        res.status(500).json({ message: "Erro ao criar cliente" });
      }
    }
  );

  app.get(
    "/api/clients/:id",
    isAuthenticated,
    async (req, res) => {
      try {
        const client = await storage.getClient(req.params.id);
        if (!client) {
          return res.status(404).json({ message: "Cliente não encontrado" });
        }
        res.json(client);
      } catch (error) {
        res.status(500).json({ message: "Erro ao buscar cliente" });
      }
    }
  );

  app.put(
    "/api/clients/:id",
    isAuthenticated,
    hasRole(["ADMIN", "PROJECT_MANAGER", "SELLER"]),
    async (req, res) => {
      try {
        const clientData = insertClientSchema.partial().parse(req.body);
        const client = await storage.updateClient(req.params.id, clientData);
        res.json(client);
      } catch (error: any) {
        if (error.name === "ZodError") {
          return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
        }
        res.status(500).json({ message: "Erro ao atualizar cliente" });
      }
    }
  );

  // Projects
  app.get(
    "/api/projects",
    isAuthenticated,
    async (req, res) => {
      try {
        // Filter based on user role
        const user = req.user;
        let filters: any = {};
        
        // Sellers only see their own projects
        if (user.role === "SELLER") {
          filters.sellerId = user.id;
        }
        
        // Project managers see projects they manage
        if (user.role === "PROJECT_MANAGER") {
          filters.managerId = user.id;
        }
        
        // Specialized roles may have department-specific filters
        if (["LAB_TECHNICIAN", "DESIGNER", "ANVISA_NOTIFIER", "PRODUCTION", "LABELING", "SHIPPING"].includes(user.role)) {
          // Each role sees projects in their department's stage
          // Others see all projects
          if (user.role === "LAB_TECHNICIAN") {
            filters.status = "FORMULA_DEVELOPMENT";
          } else if (user.role === "DESIGNER") {
            filters.status = "DESIGN";
          } else if (user.role === "ANVISA_NOTIFIER") {
            filters.status = "ANVISA_NOTIFICATION";
          } else if (user.role === "PRODUCTION") {
            filters.status = "PRODUCTION";
          } else if (user.role === "LABELING") {
            filters.status = "LABELING";
          } else if (user.role === "SHIPPING") {
            filters.status = "SHIPPING";
          }
        }
        
        const projects = await storage.listProjects(filters);
        res.json(projects);
      } catch (error) {
        res.status(500).json({ message: "Erro ao listar projetos" });
      }
    }
  );

  app.post(
    "/api/projects",
    isAuthenticated,
    hasRole(["ADMIN", "PROJECT_MANAGER", "SELLER"]),
    async (req, res) => {
      try {
        // Pré-processamento de dados para lidar com datas
        const formData = { ...req.body };

        // Verificar se expectedEndDate existe e não é null
        if (formData.expectedEndDate) {
          try {
            // Tentar converter para objeto Date (que é o que o Zod espera)
            const date = new Date(formData.expectedEndDate);
            if (!isNaN(date.getTime())) {
              formData.expectedEndDate = date;
            } else {
              formData.expectedEndDate = null;
            }
          } catch (err) {
            console.log("Erro ao processar data:", err);
            formData.expectedEndDate = null;
          }
        } else {
          formData.expectedEndDate = null;
        }
        
        console.log("Dados do projeto processados:", formData);
        const projectData = insertProjectSchema.parse(formData);
        
        // If seller is creating a project, set them as the seller
        if (req.user.role === "SELLER" && !projectData.sellerId) {
          projectData.sellerId = req.user.id;
        }
        
        const project = await storage.createProject(projectData);
        
        // Record activity
        await storage.recordActivity({
          projectId: project.id,
          userId: req.user.id,
          action: "Criou projeto",
          description: `Projeto ${project.name} criado`,
          entityType: "PROJECT",
          entityId: project.id
        });
        
        res.status(201).json(project);
      } catch (error: any) {
        console.error("Erro ao criar projeto:", error);
        if (error.name === "ZodError") {
          return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
        }
        res.status(500).json({ message: "Erro ao criar projeto", error: error.message });
      }
    }
  );

  app.get(
    "/api/projects/:id",
    isAuthenticated,
    async (req, res) => {
      try {
        const project = await storage.getProject(req.params.id);
        if (!project) {
          return res.status(404).json({ message: "Projeto não encontrado" });
        }
        res.json(project);
      } catch (error) {
        res.status(500).json({ message: "Erro ao buscar projeto" });
      }
    }
  );

  app.put(
    "/api/projects/:id",
    isAuthenticated,
    async (req, res) => {
      try {
        const project = await storage.getProject(req.params.id);
        if (!project) {
          return res.status(404).json({ message: "Projeto não encontrado" });
        }
        
        // Check permissions
        if (req.user.role !== "ADMIN" && req.user.role !== "PROJECT_MANAGER") {
          if (project.sellerId !== req.user.id) {
            return res.status(403).json({ message: "Não autorizado a editar este projeto" });
          }
          
          // Sellers can only edit their own projects in SALES stage
          if (project.status !== "SALES") {
            return res.status(403).json({ message: "Não é possível editar projeto neste estágio" });
          }
        }
        
        // Processamento da data para atualização
        const formData = { ...req.body };
        if (formData.expectedEndDate) {
          try {
            const date = new Date(formData.expectedEndDate);
            if (!isNaN(date.getTime())) {
              formData.expectedEndDate = date;
            } else {
              formData.expectedEndDate = null;
            }
          } catch (err) {
            formData.expectedEndDate = null;
          }
        }
        
        const projectData = insertProjectSchema.partial().parse(formData);
        const updatedProject = await storage.updateProject(req.params.id, projectData);
        
        // Record activity
        await storage.recordActivity({
          projectId: project.id,
          userId: req.user.id,
          action: "Atualizou projeto",
          description: `Projeto ${project.name} atualizado`,
          entityType: "PROJECT",
          entityId: project.id
        });
        
        res.json(updatedProject);
      } catch (error: any) {
        if (error.name === "ZodError") {
          return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
        }
        res.status(500).json({ message: "Erro ao atualizar projeto" });
      }
    }
  );

  // Products
  app.get(
    "/api/projects/:projectId/products",
    isAuthenticated,
    async (req, res) => {
      try {
        const products = await storage.listProductsByProject(req.params.projectId);
        res.json(products);
      } catch (error) {
        res.status(500).json({ message: "Erro ao listar produtos" });
      }
    }
  );

  app.post(
    "/api/projects/:projectId/products",
    isAuthenticated,
    hasRole(["ADMIN", "PROJECT_MANAGER", "SELLER"]),
    async (req, res) => {
      try {
        const project = await storage.getProject(req.params.projectId);
        if (!project) {
          return res.status(404).json({ message: "Projeto não encontrado" });
        }
        
        // Only allow adding products in SALES stage
        if (project.status !== "SALES" && req.user.role !== "ADMIN" && req.user.role !== "PROJECT_MANAGER") {
          return res.status(403).json({ message: "Não é possível adicionar produtos neste estágio" });
        }
        
        const productData = insertProductSchema.parse({
          ...req.body,
          projectId: req.params.projectId
        });
        
        const product = await storage.createProduct(productData);
        
        // Record activity
        await storage.recordActivity({
          projectId: project.id,
          userId: req.user.id,
          action: "Adicionou produto",
          description: `Produto ${product.name} adicionado ao projeto`,
          entityType: "PRODUCT",
          entityId: product.id
        });
        
        res.status(201).json(product);
      } catch (error: any) {
        if (error.name === "ZodError") {
          return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
        }
        res.status(500).json({ message: "Erro ao criar produto" });
      }
    }
  );

  app.get(
    "/api/products/:id",
    isAuthenticated,
    async (req, res) => {
      try {
        const product = await storage.getProduct(req.params.id);
        if (!product) {
          return res.status(404).json({ message: "Produto não encontrado" });
        }
        res.json(product);
      } catch (error) {
        res.status(500).json({ message: "Erro ao buscar produto" });
      }
    }
  );

  app.put(
    "/api/products/:id",
    isAuthenticated,
    async (req, res) => {
      try {
        const product = await storage.getProduct(req.params.id);
        if (!product) {
          return res.status(404).json({ message: "Produto não encontrado" });
        }
        
        const project = await storage.getProject(product.projectId);
        
        // Check permissions based on role and project stage
        if (req.user.role !== "ADMIN" && req.user.role !== "PROJECT_MANAGER") {
          if (req.user.role === "SELLER" && project?.status !== "SALES") {
            return res.status(403).json({ message: "Não é possível editar produto neste estágio" });
          }
        }
        
        const productData = insertProductSchema.partial().parse(req.body);
        const updatedProduct = await storage.updateProduct(req.params.id, productData);
        
        // Record activity
        await storage.recordActivity({
          projectId: product.projectId,
          userId: req.user.id,
          action: "Atualizou produto",
          description: `Produto ${product.name} atualizado`,
          entityType: "PRODUCT",
          entityId: product.id
        });
        
        res.json(updatedProduct);
      } catch (error: any) {
        if (error.name === "ZodError") {
          return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
        }
        res.status(500).json({ message: "Erro ao atualizar produto" });
      }
    }
  );

  // Packagings
  app.get(
    "/api/packagings",
    isAuthenticated,
    async (req, res) => {
      try {
        const packagings = await storage.listPackagings();
        res.json(packagings);
      } catch (error) {
        res.status(500).json({ message: "Erro ao listar embalagens" });
      }
    }
  );

  app.post(
    "/api/packagings",
    isAuthenticated,
    hasRole(["ADMIN", "PROJECT_MANAGER"]),
    async (req, res) => {
      try {
        const packagingData = insertPackagingSchema.parse(req.body);
        const packaging = await storage.createPackaging(packagingData);
        res.status(201).json(packaging);
      } catch (error: any) {
        if (error.name === "ZodError") {
          return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
        }
        res.status(500).json({ message: "Erro ao criar embalagem" });
      }
    }
  );
  
  app.get(
    "/api/packagings/:id",
    isAuthenticated,
    async (req, res) => {
      try {
        const packaging = await storage.getPackaging(req.params.id);
        
        if (!packaging) {
          return res.status(404).json({ message: "Embalagem não encontrada" });
        }
        
        res.json(packaging);
      } catch (error) {
        res.status(500).json({ message: "Erro ao buscar embalagem" });
      }
    }
  );
  
  app.put(
    "/api/packagings/:id",
    isAuthenticated,
    hasRole(["ADMIN", "PROJECT_MANAGER"]),
    async (req, res) => {
      try {
        const packagingId = req.params.id;
        const existingPackaging = await storage.getPackaging(packagingId);
        
        if (!existingPackaging) {
          return res.status(404).json({ message: "Embalagem não encontrada" });
        }
        
        const packagingData = insertPackagingSchema.parse(req.body);
        const updatedPackaging = await storage.updatePackaging(packagingId, packagingData);
        
        res.json(updatedPackaging);
      } catch (error: any) {
        if (error.name === "ZodError") {
          return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
        }
        res.status(500).json({ message: "Erro ao atualizar embalagem" });
      }
    }
  );
  
  app.delete(
    "/api/packagings/:id",
    isAuthenticated,
    hasRole(["ADMIN", "PROJECT_MANAGER"]),
    async (req, res) => {
      try {
        const packagingId = req.params.id;
        const existingPackaging = await storage.getPackaging(packagingId);
        
        if (!existingPackaging) {
          return res.status(404).json({ message: "Embalagem não encontrada" });
        }
        
        // Verificar se a embalagem está sendo usada em algum produto
        // Essa verificação depende da modelagem de dados, mas poderia ser implementada assim:
        // const productsUsingPackaging = await storage.listProductsByPackaging(packagingId);
        // if (productsUsingPackaging.length > 0) {
        //   return res.status(400).json({ message: "Não é possível excluir uma embalagem que está sendo usada em produtos" });
        // }
        
        await storage.deletePackaging(packagingId);
        
        res.status(204).send();
      } catch (error) {
        res.status(500).json({ message: "Erro ao excluir embalagem" });
      }
    }
  );

  // Ingredients
  app.get(
    "/api/ingredients",
    isAuthenticated,
    async (req, res) => {
      try {
        const ingredients = await storage.listIngredients();
        res.json(ingredients);
      } catch (error) {
        res.status(500).json({ message: "Erro ao listar ingredientes" });
      }
    }
  );

  app.post(
    "/api/ingredients",
    isAuthenticated,
    hasRole(["ADMIN", "PROJECT_MANAGER", "LAB_TECHNICIAN"]),
    async (req, res) => {
      try {
        // Validação manual dos campos obrigatórios para depurar o problema
        if (!req.body.name || !req.body.inciName || req.body.quantity === undefined || 
            !req.body.unit || req.body.price === undefined || !req.body.type) {
          console.log("Dados do ingrediente inválidos:", req.body);
          return res.status(400).json({ 
            message: "Dados inválidos", 
            errors: [
              { code: "missing_fields", message: "Todos os campos obrigatórios devem ser fornecidos" }
            ]
          });
        }

        // Validar e converter tipos de dados
        if (typeof req.body.quantity !== 'number' || isNaN(req.body.quantity)) {
          req.body.quantity = parseFloat(req.body.quantity);
        }
        
        if (typeof req.body.price !== 'number' || isNaN(req.body.price)) {
          req.body.price = parseFloat(req.body.price);
        }

        console.log("Dados do ingrediente para criar:", req.body);
        const ingredient = await storage.createIngredient(req.body);
        console.log("Ingrediente criado:", ingredient);
        res.status(201).json(ingredient);
      } catch (error: any) {
        console.error("Erro ao criar ingrediente:", error);
        if (error.name === "ZodError") {
          return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
        }
        res.status(500).json({ message: "Erro ao criar ingrediente", error: error.message || error });
      }
    }
  );

  // Formulas
  app.get(
    "/api/products/:productId/formulas",
    isAuthenticated,
    async (req, res) => {
      try {
        const formulas = await storage.listFormulasByProduct(req.params.productId);
        res.json(formulas);
      } catch (error) {
        res.status(500).json({ message: "Erro ao listar fórmulas" });
      }
    }
  );

  app.post(
    "/api/products/:productId/formulas",
    isAuthenticated,
    hasRole(["ADMIN", "PROJECT_MANAGER", "LAB_TECHNICIAN"]),
    async (req, res) => {
      try {
        const product = await storage.getProduct(req.params.productId);
        if (!product) {
          return res.status(404).json({ message: "Produto não encontrado" });
        }
        
        const project = await storage.getProject(product.projectId);
        if (project?.status !== "FORMULA_DEVELOPMENT" && req.user.role !== "ADMIN" && req.user.role !== "PROJECT_MANAGER") {
          return res.status(403).json({ message: "Projeto não está na fase de desenvolvimento de fórmulas" });
        }
        
        const formulaData = insertFormulaSchema.parse({
          ...req.body,
          productId: req.params.productId,
          creatorId: req.user.id
        });
        
        const formula = await storage.createFormula(formulaData);
        
        // Record activity
        await storage.recordActivity({
          projectId: product.projectId,
          userId: req.user.id,
          action: "Criou fórmula",
          description: `Fórmula ${formula.name} criada para o produto ${product.name}`,
          entityType: "FORMULA",
          entityId: formula.id
        });
        
        res.status(201).json(formula);
      } catch (error: any) {
        if (error.name === "ZodError") {
          return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
        }
        res.status(500).json({ message: "Erro ao criar fórmula" });
      }
    }
  );

  app.get(
    "/api/formulas/:id",
    isAuthenticated,
    async (req, res) => {
      try {
        const formula = await storage.getFormula(req.params.id);
        if (!formula) {
          return res.status(404).json({ message: "Fórmula não encontrada" });
        }
        res.json(formula);
      } catch (error) {
        res.status(500).json({ message: "Erro ao buscar fórmula" });
      }
    }
  );

  app.put(
    "/api/formulas/:id",
    isAuthenticated,
    hasRole(["ADMIN", "PROJECT_MANAGER", "LAB_TECHNICIAN"]),
    async (req, res) => {
      try {
        const formula = await storage.getFormula(req.params.id);
        if (!formula) {
          return res.status(404).json({ message: "Fórmula não encontrada" });
        }
        
        // Only allow editing formulas in draft or rejected status
        if (formula.status !== "DRAFT" && formula.status !== "REJECTED" && req.user.role !== "ADMIN" && req.user.role !== "PROJECT_MANAGER") {
          return res.status(403).json({ message: "Não é possível editar fórmula neste estágio" });
        }
        
        const formulaData = insertFormulaSchema.partial().parse(req.body);
        const updatedFormula = await storage.updateFormula(req.params.id, formulaData);
        
        // Record activity
        await storage.recordActivity({
          projectId: formula.productId, // This will need to fetch the product to get the projectId
          userId: req.user.id,
          action: "Atualizou fórmula",
          description: `Fórmula ${formula.name} atualizada`,
          entityType: "FORMULA",
          entityId: formula.id
        });
        
        res.json(updatedFormula);
      } catch (error: any) {
        if (error.name === "ZodError") {
          return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
        }
        res.status(500).json({ message: "Erro ao atualizar fórmula" });
      }
    }
  );

  // Formula Ingredients
  app.get(
    "/api/formulas/:formulaId/ingredients",
    isAuthenticated,
    async (req, res) => {
      try {
        const ingredients = await storage.listFormulaIngredients(req.params.formulaId);
        res.json(ingredients);
      } catch (error) {
        res.status(500).json({ message: "Erro ao listar ingredientes da fórmula" });
      }
    }
  );

  app.post(
    "/api/formulas/:formulaId/ingredients",
    isAuthenticated,
    hasRole(["ADMIN", "PROJECT_MANAGER", "LAB_TECHNICIAN"]),
    async (req, res) => {
      try {
        const formula = await storage.getFormula(req.params.formulaId);
        if (!formula) {
          return res.status(404).json({ message: "Fórmula não encontrada" });
        }
        
        // Only allow adding ingredients to formulas in draft or rejected status
        if (formula.status !== "DRAFT" && formula.status !== "REJECTED" && req.user.role !== "ADMIN" && req.user.role !== "PROJECT_MANAGER") {
          return res.status(403).json({ message: "Não é possível adicionar ingredientes neste estágio" });
        }
        
        const ingredientData = insertFormulaIngredientSchema.parse({
          ...req.body,
          formulaId: req.params.formulaId
        });
        
        const formulaIngredient = await storage.addIngredientToFormula(ingredientData);
        
        // Update formula total cost
        const allIngredients = await storage.listFormulaIngredients(req.params.formulaId);
        const totalCost = allIngredients.reduce((sum, item) => sum + item.cost, 0);
        await storage.updateFormula(req.params.formulaId, { totalCost });
        
        res.status(201).json(formulaIngredient);
      } catch (error: any) {
        if (error.name === "ZodError") {
          return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
        }
        res.status(500).json({ message: "Erro ao adicionar ingrediente" });
      }
    }
  );

  // Designs
  app.get(
    "/api/products/:productId/designs",
    isAuthenticated,
    async (req, res) => {
      try {
        const designs = await storage.listDesignsByProduct(req.params.productId);
        res.json(designs);
      } catch (error) {
        res.status(500).json({ message: "Erro ao listar designs" });
      }
    }
  );

  app.post(
    "/api/products/:productId/designs",
    isAuthenticated,
    hasRole(["ADMIN", "PROJECT_MANAGER", "DESIGNER"]),
    async (req, res) => {
      try {
        const product = await storage.getProduct(req.params.productId);
        if (!product) {
          return res.status(404).json({ message: "Produto não encontrado" });
        }
        
        const project = await storage.getProject(product.projectId);
        if (project?.status !== "DESIGN" && req.user.role !== "ADMIN" && req.user.role !== "PROJECT_MANAGER") {
          return res.status(403).json({ message: "Projeto não está na fase de design" });
        }
        
        const designData = insertDesignSchema.parse({
          ...req.body,
          productId: req.params.productId,
          designerId: req.user.id
        });
        
        const design = await storage.createDesign(designData);
        
        // Record activity
        await storage.recordActivity({
          projectId: product.projectId,
          userId: req.user.id,
          action: "Criou design",
          description: `Design ${design.name} criado para o produto ${product.name}`,
          entityType: "DESIGN",
          entityId: design.id
        });
        
        res.status(201).json(design);
      } catch (error: any) {
        if (error.name === "ZodError") {
          return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
        }
        res.status(500).json({ message: "Erro ao criar design" });
      }
    }
  );

  app.get(
    "/api/designs/:id",
    isAuthenticated,
    async (req, res) => {
      try {
        const design = await storage.getDesign(req.params.id);
        if (!design) {
          return res.status(404).json({ message: "Design não encontrado" });
        }
        res.json(design);
      } catch (error) {
        res.status(500).json({ message: "Erro ao buscar design" });
      }
    }
  );

  app.put(
    "/api/designs/:id",
    isAuthenticated,
    hasRole(["ADMIN", "PROJECT_MANAGER", "DESIGNER"]),
    async (req, res) => {
      try {
        const design = await storage.getDesign(req.params.id);
        if (!design) {
          return res.status(404).json({ message: "Design não encontrado" });
        }
        
        // Only allow editing designs in draft or rejected status
        if (design.status !== "DRAFT" && design.status !== "REJECTED" && req.user.role !== "ADMIN" && req.user.role !== "PROJECT_MANAGER") {
          return res.status(403).json({ message: "Não é possível editar design neste estágio" });
        }
        
        const designData = insertDesignSchema.partial().parse(req.body);
        const updatedDesign = await storage.updateDesign(req.params.id, designData);
        
        // Record activity
        await storage.recordActivity({
          projectId: (await storage.getProduct(design.productId))?.projectId!,
          userId: req.user.id,
          action: "Atualizou design",
          description: `Design ${design.name} atualizado`,
          entityType: "DESIGN",
          entityId: design.id
        });
        
        res.json(updatedDesign);
      } catch (error: any) {
        if (error.name === "ZodError") {
          return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
        }
        res.status(500).json({ message: "Erro ao atualizar design" });
      }
    }
  );

  // ANVISA Notifications
  app.get(
    "/api/projects/:projectId/anvisa",
    isAuthenticated,
    async (req, res) => {
      try {
        const anvisaNotifications = await storage.listAnvisaNotificationsByProject(req.params.projectId);
        res.json(anvisaNotifications);
      } catch (error) {
        res.status(500).json({ message: "Erro ao listar notificações ANVISA" });
      }
    }
  );

  app.post(
    "/api/projects/:projectId/anvisa",
    isAuthenticated,
    hasRole(["ADMIN", "PROJECT_MANAGER", "ANVISA_NOTIFIER"]),
    async (req, res) => {
      try {
        const project = await storage.getProject(req.params.projectId);
        if (!project) {
          return res.status(404).json({ message: "Projeto não encontrado" });
        }
        
        if (project.status !== "ANVISA_NOTIFICATION" && req.user.role !== "ADMIN" && req.user.role !== "PROJECT_MANAGER") {
          return res.status(403).json({ message: "Projeto não está na fase de notificação ANVISA" });
        }
        
        const anvisaData = insertAnvisaNotificationSchema.parse({
          ...req.body,
          projectId: req.params.projectId,
          notifierId: req.user.id
        });
        
        const anvisaNotification = await storage.createAnvisaNotification(anvisaData);
        
        // Record activity
        await storage.recordActivity({
          projectId: project.id,
          userId: req.user.id,
          action: "Criou notificação ANVISA",
          description: "Notificação ANVISA criada",
          entityType: "ANVISA",
          entityId: anvisaNotification.id
        });
        
        res.status(201).json(anvisaNotification);
      } catch (error: any) {
        if (error.name === "ZodError") {
          return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
        }
        res.status(500).json({ message: "Erro ao criar notificação ANVISA" });
      }
    }
  );

  app.put(
    "/api/anvisa/:id",
    isAuthenticated,
    hasRole(["ADMIN", "PROJECT_MANAGER", "ANVISA_NOTIFIER"]),
    async (req, res) => {
      try {
        const anvisaNotification = await storage.getAnvisaNotification(req.params.id);
        if (!anvisaNotification) {
          return res.status(404).json({ message: "Notificação ANVISA não encontrada" });
        }
        
        const anvisaData = insertAnvisaNotificationSchema.partial().parse(req.body);
        const updatedAnvisa = await storage.updateAnvisaNotification(req.params.id, anvisaData);
        
        // Record activity
        await storage.recordActivity({
          projectId: anvisaNotification.projectId,
          userId: req.user.id,
          action: "Atualizou notificação ANVISA",
          description: `Notificação ANVISA atualizada para status: ${updatedAnvisa.status}`,
          entityType: "ANVISA",
          entityId: anvisaNotification.id
        });
        
        res.json(updatedAnvisa);
      } catch (error: any) {
        if (error.name === "ZodError") {
          return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
        }
        res.status(500).json({ message: "Erro ao atualizar notificação ANVISA" });
      }
    }
  );

  // Production Records
  app.get(
    "/api/products/:productId/production",
    isAuthenticated,
    async (req, res) => {
      try {
        const productionRecords = await storage.listProductionRecordsByProduct(req.params.productId);
        res.json(productionRecords);
      } catch (error) {
        res.status(500).json({ message: "Erro ao listar registros de produção" });
      }
    }
  );

  app.post(
    "/api/products/:productId/production",
    isAuthenticated,
    hasRole(["ADMIN", "PROJECT_MANAGER", "PRODUCTION"]),
    async (req, res) => {
      try {
        const product = await storage.getProduct(req.params.productId);
        if (!product) {
          return res.status(404).json({ message: "Produto não encontrado" });
        }
        
        const project = await storage.getProject(product.projectId);
        if (project?.status !== "PRODUCTION" && req.user.role !== "ADMIN" && req.user.role !== "PROJECT_MANAGER") {
          return res.status(403).json({ message: "Projeto não está na fase de produção" });
        }
        
        const productionData = insertProductionRecordSchema.parse({
          ...req.body,
          productId: req.params.productId,
          projectId: product.projectId,
          operatorId: req.user.id
        });
        
        const productionRecord = await storage.createProductionRecord(productionData);
        
        // Record activity
        await storage.recordActivity({
          projectId: product.projectId,
          userId: req.user.id,
          action: "Iniciou produção",
          description: `Produção iniciada para o produto ${product.name}, lote: ${productionRecord.batchNumber}`,
          entityType: "PRODUCTION",
          entityId: productionRecord.id
        });
        
        res.status(201).json(productionRecord);
      } catch (error: any) {
        if (error.name === "ZodError") {
          return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
        }
        res.status(500).json({ message: "Erro ao criar registro de produção" });
      }
    }
  );

  app.put(
    "/api/production/:id",
    isAuthenticated,
    hasRole(["ADMIN", "PROJECT_MANAGER", "PRODUCTION"]),
    async (req, res) => {
      try {
        const productionRecord = await storage.getProductionRecord(req.params.id);
        if (!productionRecord) {
          return res.status(404).json({ message: "Registro de produção não encontrado" });
        }
        
        const productionData = insertProductionRecordSchema.partial().parse(req.body);
        const updatedProduction = await storage.updateProductionRecord(req.params.id, productionData);
        
        // If status changed to COMPLETED, update product status and notify labeling
        if (productionData.status === "COMPLETED" && productionRecord.status !== "COMPLETED") {
          // Update product status
          const product = await storage.getProduct(productionRecord.productId);
          if (product) {
            await storage.updateProduct(product.id, { status: "LABELING_PENDING" });
          }
          
          // Update project status if all products are completed
          const project = await storage.getProject(productionRecord.projectId);
          const products = await storage.listProductsByProject(productionRecord.projectId);
          const allProductsCompleted = products.every(p => 
            p.status === "LABELING_PENDING" || 
            p.status === "LABELING_COMPLETED" || 
            p.status === "SHIPPING_PENDING" || 
            p.status === "SHIPPING_COMPLETED"
          );
          
          if (allProductsCompleted && project) {
            await storage.updateProject(project.id, { status: "LABELING" });
            
            // Create notification for labeling department
            const labelingUsers = await storage.listUsers();
            for (const user of labelingUsers) {
              if (user.role === "LABELING") {
                await storage.createNotification({
                  title: "Produto pronto para rotulagem",
                  message: `O produto ${product?.name} está pronto para rotulagem`,
                  type: "INFO",
                  projectId: project.id,
                  senderId: req.user.id,
                  receiverId: user.id
                });
              }
            }
          }
        }
        
        // Record activity
        await storage.recordActivity({
          projectId: productionRecord.projectId,
          userId: req.user.id,
          action: "Atualizou produção",
          description: `Produção atualizada para status: ${updatedProduction.status}`,
          entityType: "PRODUCTION",
          entityId: productionRecord.id
        });
        
        res.json(updatedProduction);
      } catch (error: any) {
        if (error.name === "ZodError") {
          return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
        }
        res.status(500).json({ message: "Erro ao atualizar registro de produção" });
      }
    }
  );

  // Labeling Records
  app.get(
    "/api/products/:productId/labeling",
    isAuthenticated,
    async (req, res) => {
      try {
        const labelingRecords = await storage.listLabelingRecordsByProduct(req.params.productId);
        res.json(labelingRecords);
      } catch (error) {
        res.status(500).json({ message: "Erro ao listar registros de rotulagem" });
      }
    }
  );

  app.post(
    "/api/products/:productId/labeling",
    isAuthenticated,
    hasRole(["ADMIN", "PROJECT_MANAGER", "LABELING"]),
    async (req, res) => {
      try {
        const product = await storage.getProduct(req.params.productId);
        if (!product) {
          return res.status(404).json({ message: "Produto não encontrado" });
        }
        
        const project = await storage.getProject(product.projectId);
        if (project?.status !== "LABELING" && req.user.role !== "ADMIN" && req.user.role !== "PROJECT_MANAGER") {
          return res.status(403).json({ message: "Projeto não está na fase de rotulagem" });
        }
        
        const labelingData = insertLabelingRecordSchema.parse({
          ...req.body,
          productId: req.params.productId,
          projectId: product.projectId,
          operatorId: req.user.id
        });
        
        const labelingRecord = await storage.createLabelingRecord(labelingData);
        
        // Record activity
        await storage.recordActivity({
          projectId: product.projectId,
          userId: req.user.id,
          action: "Iniciou rotulagem",
          description: `Rotulagem iniciada para o produto ${product.name}, lote: ${labelingRecord.batchNumber}`,
          entityType: "LABELING",
          entityId: labelingRecord.id
        });
        
        res.status(201).json(labelingRecord);
      } catch (error: any) {
        if (error.name === "ZodError") {
          return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
        }
        res.status(500).json({ message: "Erro ao criar registro de rotulagem" });
      }
    }
  );

  app.put(
    "/api/labeling/:id",
    isAuthenticated,
    hasRole(["ADMIN", "PROJECT_MANAGER", "LABELING"]),
    async (req, res) => {
      try {
        const labelingRecord = await storage.getLabelingRecord(req.params.id);
        if (!labelingRecord) {
          return res.status(404).json({ message: "Registro de rotulagem não encontrado" });
        }
        
        const labelingData = insertLabelingRecordSchema.partial().parse(req.body);
        const updatedLabeling = await storage.updateLabelingRecord(req.params.id, labelingData);
        
        // If status changed to COMPLETED, update product status and notify shipping
        if (labelingData.status === "COMPLETED" && labelingRecord.status !== "COMPLETED") {
          // Update product status
          const product = await storage.getProduct(labelingRecord.productId);
          if (product) {
            await storage.updateProduct(product.id, { status: "SHIPPING_PENDING" });
          }
          
          // Update project status if all products are completed
          const project = await storage.getProject(labelingRecord.projectId);
          const products = await storage.listProductsByProject(labelingRecord.projectId);
          const allProductsCompleted = products.every(p => 
            p.status === "SHIPPING_PENDING" || 
            p.status === "SHIPPING_COMPLETED"
          );
          
          if (allProductsCompleted && project) {
            await storage.updateProject(project.id, { status: "SHIPPING" });
            
            // Create notification for shipping department
            const shippingUsers = await storage.listUsers();
            for (const user of shippingUsers) {
              if (user.role === "SHIPPING") {
                await storage.createNotification({
                  title: "Produto pronto para expedição",
                  message: `O produto ${product?.name} está pronto para expedição`,
                  type: "INFO",
                  projectId: project.id,
                  senderId: req.user.id,
                  receiverId: user.id
                });
              }
            }
          }
        }
        
        // Record activity
        await storage.recordActivity({
          projectId: labelingRecord.projectId,
          userId: req.user.id,
          action: "Atualizou rotulagem",
          description: `Rotulagem atualizada para status: ${updatedLabeling.status}`,
          entityType: "LABELING",
          entityId: labelingRecord.id
        });
        
        res.json(updatedLabeling);
      } catch (error: any) {
        if (error.name === "ZodError") {
          return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
        }
        res.status(500).json({ message: "Erro ao atualizar registro de rotulagem" });
      }
    }
  );

  // Shipping Records
  app.get(
    "/api/products/:productId/shipping",
    isAuthenticated,
    async (req, res) => {
      try {
        const shippingRecords = await storage.listShippingRecordsByProduct(req.params.productId);
        res.json(shippingRecords);
      } catch (error) {
        res.status(500).json({ message: "Erro ao listar registros de expedição" });
      }
    }
  );

  app.post(
    "/api/products/:productId/shipping",
    isAuthenticated,
    hasRole(["ADMIN", "PROJECT_MANAGER", "SHIPPING"]),
    async (req, res) => {
      try {
        const product = await storage.getProduct(req.params.productId);
        if (!product) {
          return res.status(404).json({ message: "Produto não encontrado" });
        }
        
        const project = await storage.getProject(product.projectId);
        if (project?.status !== "SHIPPING" && req.user.role !== "ADMIN" && req.user.role !== "PROJECT_MANAGER") {
          return res.status(403).json({ message: "Projeto não está na fase de expedição" });
        }
        
        const shippingData = insertShippingRecordSchema.parse({
          ...req.body,
          productId: req.params.productId,
          projectId: product.projectId,
          operatorId: req.user.id
        });
        
        const shippingRecord = await storage.createShippingRecord(shippingData);
        
        // Record activity
        await storage.recordActivity({
          projectId: product.projectId,
          userId: req.user.id,
          action: "Iniciou expedição",
          description: `Expedição iniciada para o produto ${product.name}, lote: ${shippingRecord.batchNumber}`,
          entityType: "SHIPPING",
          entityId: shippingRecord.id
        });
        
        res.status(201).json(shippingRecord);
      } catch (error: any) {
        if (error.name === "ZodError") {
          return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
        }
        res.status(500).json({ message: "Erro ao criar registro de expedição" });
      }
    }
  );

  app.put(
    "/api/shipping/:id",
    isAuthenticated,
    hasRole(["ADMIN", "PROJECT_MANAGER", "SHIPPING"]),
    async (req, res) => {
      try {
        const shippingRecord = await storage.getShippingRecord(req.params.id);
        if (!shippingRecord) {
          return res.status(404).json({ message: "Registro de expedição não encontrado" });
        }
        
        const shippingData = insertShippingRecordSchema.partial().parse(req.body);
        const updatedShipping = await storage.updateShippingRecord(req.params.id, shippingData);
        
        // If status changed to COMPLETED, update product status and project status if all completed
        if (shippingData.status === "COMPLETED" && shippingRecord.status !== "COMPLETED") {
          // Update product status
          const product = await storage.getProduct(shippingRecord.productId);
          if (product) {
            await storage.updateProduct(product.id, { status: "SHIPPING_COMPLETED" });
          }
          
          // Update project status if all products are completed
          const project = await storage.getProject(shippingRecord.projectId);
          const products = await storage.listProductsByProject(shippingRecord.projectId);
          const allProductsCompleted = products.every(p => p.status === "SHIPPING_COMPLETED");
          
          if (allProductsCompleted && project) {
            await storage.updateProject(project.id, { 
              status: "COMPLETED",
              completedDate: new Date()
            });
            
            // Create notification for project manager and seller
            if (project.managerId) {
              await storage.createNotification({
                title: "Projeto concluído",
                message: `O projeto ${project.name} foi concluído com sucesso`,
                type: "SUCCESS",
                projectId: project.id,
                senderId: req.user.id,
                receiverId: project.managerId
              });
            }
            
            await storage.createNotification({
              title: "Projeto concluído",
              message: `O projeto ${project.name} foi concluído com sucesso`,
              type: "SUCCESS",
              projectId: project.id,
              senderId: req.user.id,
              receiverId: project.sellerId
            });
          }
        }
        
        // Record activity
        await storage.recordActivity({
          projectId: shippingRecord.projectId,
          userId: req.user.id,
          action: "Atualizou expedição",
          description: `Expedição atualizada para status: ${updatedShipping.status}`,
          entityType: "SHIPPING",
          entityId: shippingRecord.id
        });
        
        res.json(updatedShipping);
      } catch (error: any) {
        if (error.name === "ZodError") {
          return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
        }
        res.status(500).json({ message: "Erro ao atualizar registro de expedição" });
      }
    }
  );

  // Comments
  app.get(
    "/api/projects/:projectId/comments",
    isAuthenticated,
    async (req, res) => {
      try {
        const comments = await storage.listCommentsByProject(req.params.projectId);
        res.json(comments);
      } catch (error) {
        res.status(500).json({ message: "Erro ao listar comentários" });
      }
    }
  );

  app.get(
    "/api/formulas/:formulaId/comments",
    isAuthenticated,
    async (req, res) => {
      try {
        const comments = await storage.listCommentsByFormula(req.params.formulaId);
        res.json(comments);
      } catch (error) {
        res.status(500).json({ message: "Erro ao listar comentários" });
      }
    }
  );

  app.get(
    "/api/designs/:designId/comments",
    isAuthenticated,
    async (req, res) => {
      try {
        const comments = await storage.listCommentsByDesign(req.params.designId);
        res.json(comments);
      } catch (error) {
        res.status(500).json({ message: "Erro ao listar comentários" });
      }
    }
  );

  app.get(
    "/api/anvisa/:anvisaId/comments",
    isAuthenticated,
    async (req, res) => {
      try {
        const comments = await storage.listCommentsByAnvisa(req.params.anvisaId);
        res.json(comments);
      } catch (error) {
        res.status(500).json({ message: "Erro ao listar comentários" });
      }
    }
  );

  app.post(
    "/api/comments",
    isAuthenticated,
    async (req, res) => {
      try {
        const commentData = insertCommentSchema.parse({
          ...req.body,
          userId: req.user.id
        });
        
        const comment = await storage.createComment(commentData);
        
        // Create notification if comment is on a project
        if (commentData.projectId) {
          const project = await storage.getProject(commentData.projectId);
          if (project) {
            // Notify project manager if not the commenter
            if (project.managerId && project.managerId !== req.user.id) {
              await storage.createNotification({
                title: "Novo comentário no projeto",
                message: `Novo comentário no projeto ${project.name}`,
                type: "INFO",
                projectId: project.id,
                senderId: req.user.id,
                receiverId: project.managerId
              });
            }
            
            // Notify seller if not the commenter
            if (project.sellerId !== req.user.id) {
              await storage.createNotification({
                title: "Novo comentário no projeto",
                message: `Novo comentário no projeto ${project.name}`,
                type: "INFO",
                projectId: project.id,
                senderId: req.user.id,
                receiverId: project.sellerId
              });
            }
          }
        }
        
        res.status(201).json(comment);
      } catch (error: any) {
        if (error.name === "ZodError") {
          return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
        }
        res.status(500).json({ message: "Erro ao criar comentário" });
      }
    }
  );

  // Notifications
  app.get(
    "/api/notifications",
    isAuthenticated,
    async (req, res) => {
      try {
        const notifications = await storage.listNotificationsByUser(req.user.id);
        res.json(notifications);
      } catch (error) {
        res.status(500).json({ message: "Erro ao listar notificações" });
      }
    }
  );

  app.post(
    "/api/notifications/:id/read",
    isAuthenticated,
    async (req, res) => {
      try {
        const notification = await storage.getNotification(req.params.id);
        if (!notification) {
          return res.status(404).json({ message: "Notificação não encontrada" });
        }
        
        // Only the recipient can mark as read
        if (notification.receiverId !== req.user.id) {
          return res.status(403).json({ message: "Não autorizado a marcar esta notificação como lida" });
        }
        
        const updatedNotification = await storage.markNotificationAsRead(req.params.id);
        res.json(updatedNotification);
      } catch (error) {
        res.status(500).json({ message: "Erro ao marcar notificação como lida" });
      }
    }
  );

  app.post(
    "/api/notifications",
    isAuthenticated,
    async (req, res) => {
      try {
        const notificationData = insertNotificationSchema.parse({
          ...req.body,
          senderId: req.user.id
        });
        
        const notification = await storage.createNotification(notificationData);
        res.status(201).json(notification);
      } catch (error: any) {
        if (error.name === "ZodError") {
          return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
        }
        res.status(500).json({ message: "Erro ao criar notificação" });
      }
    }
  );

  // Activities
  app.get(
    "/api/projects/:projectId/activities",
    isAuthenticated,
    async (req, res) => {
      try {
        const activities = await storage.listActivitiesByProject(req.params.projectId);
        res.json(activities);
      } catch (error) {
        res.status(500).json({ message: "Erro ao listar atividades" });
      }
    }
  );

  const httpServer = createServer(app);
  return httpServer;
}
