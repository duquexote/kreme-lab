import { 
  users, 
  clients,
  projects,
  products,
  packagings,
  ingredients,
  formulas,
  formulaIngredients,
  designs,
  anvisaNotifications,
  productionRecords,
  labelingRecords,
  shippingRecords,
  activities,
  comments,
  notifications,
  type User,
  type InsertUser,
  type Client,
  type InsertClient,
  type Project,
  type InsertProject,
  type Product,
  type InsertProduct,
  type Packaging,
  type InsertPackaging,
  type Ingredient,
  type InsertIngredient,
  type Formula,
  type InsertFormula,
  type FormulaIngredient,
  type InsertFormulaIngredient,
  type Design,
  type InsertDesign,
  type AnvisaNotification,
  type InsertAnvisaNotification,
  type ProductionRecord,
  type InsertProductionRecord,
  type LabelingRecord,
  type InsertLabelingRecord,
  type ShippingRecord,
  type InsertShippingRecord,
  type Activity,
  type InsertActivity,
  type Comment,
  type InsertComment,
  type Notification,
  type InsertNotification
} from "@shared/schema";
import { db, pool } from "./db";
import { eq, and, desc, asc } from "drizzle-orm";
import connectPg from "connect-pg-simple";
import session from "express-session";

// Interface for storage operations
export interface IStorage {
  // Session store
  sessionStore: session.Store;

  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, data: Partial<InsertUser>): Promise<User>;
  listUsers(): Promise<User[]>;

  // Client operations
  createClient(client: InsertClient): Promise<Client>;
  getClient(id: string): Promise<Client | undefined>;
  updateClient(id: string, data: Partial<InsertClient>): Promise<Client>;
  listClients(): Promise<Client[]>;

  // Project operations
  createProject(project: InsertProject): Promise<Project>;
  getProject(id: string): Promise<Project | undefined>;
  updateProject(id: string, data: Partial<InsertProject>): Promise<Project>;
  listProjects(filters?: Partial<Project>): Promise<Project[]>;
  
  // Product operations
  createProduct(product: InsertProduct): Promise<Product>;
  getProduct(id: string): Promise<Product | undefined>;
  updateProduct(id: string, data: Partial<InsertProduct>): Promise<Product>;
  listProductsByProject(projectId: string): Promise<Product[]>;
  
  // Packaging operations
  createPackaging(packaging: InsertPackaging): Promise<Packaging>;
  getPackaging(id: string): Promise<Packaging | undefined>;
  updatePackaging(id: string, data: Partial<InsertPackaging>): Promise<Packaging>;
  deletePackaging(id: string): Promise<void>;
  listPackagings(): Promise<Packaging[]>;
  
  // Ingredient operations
  createIngredient(ingredient: InsertIngredient): Promise<Ingredient>;
  getIngredient(id: string): Promise<Ingredient | undefined>;
  updateIngredient(id: string, data: Partial<InsertIngredient>): Promise<Ingredient>;
  listIngredients(): Promise<Ingredient[]>;
  
  // Formula operations
  createFormula(formula: InsertFormula): Promise<Formula>;
  getFormula(id: string): Promise<Formula | undefined>;
  updateFormula(id: string, data: Partial<InsertFormula>): Promise<Formula>;
  listFormulasByProduct(productId: string): Promise<Formula[]>;
  
  // FormulaIngredient operations
  addIngredientToFormula(data: InsertFormulaIngredient): Promise<FormulaIngredient>;
  removeIngredientFromFormula(formulaId: string, ingredientId: string): Promise<void>;
  updateFormulaIngredient(formulaId: string, ingredientId: string, data: Partial<InsertFormulaIngredient>): Promise<FormulaIngredient>;
  listFormulaIngredients(formulaId: string): Promise<FormulaIngredient[]>;
  
  // Design operations
  createDesign(design: InsertDesign): Promise<Design>;
  getDesign(id: string): Promise<Design | undefined>;
  updateDesign(id: string, data: Partial<InsertDesign>): Promise<Design>;
  listDesignsByProduct(productId: string): Promise<Design[]>;
  
  // ANVISA operations
  createAnvisaNotification(data: InsertAnvisaNotification): Promise<AnvisaNotification>;
  getAnvisaNotification(id: string): Promise<AnvisaNotification | undefined>;
  updateAnvisaNotification(id: string, data: Partial<InsertAnvisaNotification>): Promise<AnvisaNotification>;
  listAnvisaNotificationsByProject(projectId: string): Promise<AnvisaNotification[]>;
  
  // Production operations
  createProductionRecord(data: InsertProductionRecord): Promise<ProductionRecord>;
  getProductionRecord(id: string): Promise<ProductionRecord | undefined>;
  updateProductionRecord(id: string, data: Partial<InsertProductionRecord>): Promise<ProductionRecord>;
  listProductionRecordsByProduct(productId: string): Promise<ProductionRecord[]>;
  
  // Labeling operations
  createLabelingRecord(data: InsertLabelingRecord): Promise<LabelingRecord>;
  getLabelingRecord(id: string): Promise<LabelingRecord | undefined>;
  updateLabelingRecord(id: string, data: Partial<InsertLabelingRecord>): Promise<LabelingRecord>;
  listLabelingRecordsByProduct(productId: string): Promise<LabelingRecord[]>;
  
  // Shipping operations
  createShippingRecord(data: InsertShippingRecord): Promise<ShippingRecord>;
  getShippingRecord(id: string): Promise<ShippingRecord | undefined>;
  updateShippingRecord(id: string, data: Partial<InsertShippingRecord>): Promise<ShippingRecord>;
  listShippingRecordsByProduct(productId: string): Promise<ShippingRecord[]>;
  
  // Activity operations
  recordActivity(activity: InsertActivity): Promise<Activity>;
  listActivitiesByProject(projectId: string): Promise<Activity[]>;
  
  // Comment operations
  createComment(comment: InsertComment): Promise<Comment>;
  listCommentsByProject(projectId: string): Promise<Comment[]>;
  listCommentsByFormula(formulaId: string): Promise<Comment[]>;
  listCommentsByDesign(designId: string): Promise<Comment[]>;
  listCommentsByAnvisa(anvisaId: string): Promise<Comment[]>;
  
  // Notification operations
  createNotification(notification: InsertNotification): Promise<Notification>;
  getNotification(id: string): Promise<Notification | undefined>;
  markNotificationAsRead(id: string): Promise<Notification>;
  listNotificationsByUser(userId: string): Promise<Notification[]>;
}

// Database storage implementation
export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    const PostgresSessionStore = connectPg(session);
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async updateUser(id: string, data: Partial<InsertUser>): Promise<User> {
    const [updatedUser] = await db
      .update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return updatedUser;
  }

  async listUsers(): Promise<User[]> {
    return await db.select().from(users).where(eq(users.active, true));
  }

  // Client operations
  async createClient(client: InsertClient): Promise<Client> {
    const [newClient] = await db.insert(clients).values(client).returning();
    return newClient;
  }

  async getClient(id: string): Promise<Client | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.id, id));
    return client;
  }

  async updateClient(id: string, data: Partial<InsertClient>): Promise<Client> {
    const [updatedClient] = await db
      .update(clients)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(clients.id, id))
      .returning();
    return updatedClient;
  }

  async listClients(): Promise<Client[]> {
    return await db.select().from(clients).where(eq(clients.active, true));
  }

  // Project operations
  async createProject(project: InsertProject): Promise<Project> {
    const [newProject] = await db.insert(projects).values(project).returning();
    // Buscar o projeto completo com relações
    return await this.getProject(newProject.id) as Project;
  }

  async getProject(id: string): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    
    if (!project) return undefined;
    
    // Buscar cliente
    const [client] = await db.select().from(clients).where(eq(clients.id, project.clientId));
    
    // Buscar vendedor
    const [seller] = project.sellerId ? 
      await db.select().from(users).where(eq(users.id, project.sellerId)) : 
      [null];
    
    // Buscar gerente
    const [manager] = project.managerId ? 
      await db.select().from(users).where(eq(users.id, project.managerId)) : 
      [null];
    
    return {
      ...project,
      client,
      seller,
      manager
    } as Project;
  }

  async updateProject(id: string, data: Partial<InsertProject>): Promise<Project> {
    // Primeiro atualizamos o projeto
    await db
      .update(projects)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(projects.id, id));
    
    // Depois obtemos o projeto atualizado com todos os dados relacionados
    return await this.getProject(id) as Project;
  }

  async listProjects(filters?: Partial<Project>): Promise<Project[]> {
    // Iniciar com a consulta básica para projetos com condições de filtro
    let query = db.select().from(projects);
    
    if (filters) {
      const conditions = [];
      
      if (filters.status) {
        conditions.push(eq(projects.status, filters.status));
      }
      
      if (filters.clientId) {
        conditions.push(eq(projects.clientId, filters.clientId));
      }
      
      if (filters.sellerId) {
        conditions.push(eq(projects.sellerId, filters.sellerId));
      }
      
      if (filters.managerId) {
        conditions.push(eq(projects.managerId, filters.managerId));
      }
      
      if (conditions.length > 0) {
        query = query.where(and(...conditions));
      }
    }
    
    // Obter projetos básicos
    const projectsList = await query.orderBy(desc(projects.createdAt));
    
    // Para cada projeto, buscar as informações relacionadas
    const results = await Promise.all(projectsList.map(async (project) => {
      // Buscar cliente
      const [client] = await db.select().from(clients).where(eq(clients.id, project.clientId));
      
      // Buscar vendedor
      const [seller] = project.sellerId ? 
        await db.select().from(users).where(eq(users.id, project.sellerId)) : 
        [null];
      
      // Buscar gerente
      const [manager] = project.managerId ? 
        await db.select().from(users).where(eq(users.id, project.managerId)) : 
        [null];
      
      return {
        ...project,
        client,
        seller,
        manager
      } as Project;
    }));
    
    return results;
  }

  // Product operations
  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db.insert(products).values(product).returning();
    return newProduct;
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async updateProduct(id: string, data: Partial<InsertProduct>): Promise<Product> {
    const [updatedProduct] = await db
      .update(products)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    return updatedProduct;
  }

  async listProductsByProject(projectId: string): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.projectId, projectId));
  }

  // Packaging operations
  async createPackaging(packaging: InsertPackaging): Promise<Packaging> {
    const [newPackaging] = await db.insert(packagings).values(packaging).returning();
    return newPackaging;
  }

  async getPackaging(id: string): Promise<Packaging | undefined> {
    const [packaging] = await db.select().from(packagings).where(eq(packagings.id, id));
    return packaging;
  }

  async updatePackaging(id: string, data: Partial<InsertPackaging>): Promise<Packaging> {
    const [updatedPackaging] = await db
      .update(packagings)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(packagings.id, id))
      .returning();
    return updatedPackaging;
  }

  async listPackagings(): Promise<Packaging[]> {
    return await db.select().from(packagings).where(eq(packagings.active, true));
  }
  
  async deletePackaging(id: string): Promise<void> {
    // Opção 1: Exclusão física (remove o registro do banco de dados)
    // await db.delete(packagings).where(eq(packagings.id, id));
    
    // Opção 2: Exclusão lógica (marca como inativo)
    await db
      .update(packagings)
      .set({ active: false, updatedAt: new Date() })
      .where(eq(packagings.id, id));
  }

  // Ingredient operations
  async createIngredient(ingredient: InsertIngredient): Promise<Ingredient> {
    const [newIngredient] = await db.insert(ingredients).values(ingredient).returning();
    return newIngredient;
  }

  async getIngredient(id: string): Promise<Ingredient | undefined> {
    const [ingredient] = await db.select().from(ingredients).where(eq(ingredients.id, id));
    return ingredient;
  }

  async updateIngredient(id: string, data: Partial<InsertIngredient>): Promise<Ingredient> {
    const [updatedIngredient] = await db
      .update(ingredients)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(ingredients.id, id))
      .returning();
    return updatedIngredient;
  }

  async listIngredients(): Promise<Ingredient[]> {
    return await db.select().from(ingredients).where(eq(ingredients.active, true));
  }

  // Formula operations
  async createFormula(formula: InsertFormula): Promise<Formula> {
    const [newFormula] = await db.insert(formulas).values(formula).returning();
    return newFormula;
  }

  async getFormula(id: string): Promise<Formula | undefined> {
    const [formula] = await db.select().from(formulas).where(eq(formulas.id, id));
    return formula;
  }

  async updateFormula(id: string, data: Partial<InsertFormula>): Promise<Formula> {
    const [updatedFormula] = await db
      .update(formulas)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(formulas.id, id))
      .returning();
    return updatedFormula;
  }

  async listFormulasByProduct(productId: string): Promise<Formula[]> {
    return await db
      .select()
      .from(formulas)
      .where(eq(formulas.productId, productId))
      .orderBy(desc(formulas.version));
  }

  // FormulaIngredient operations
  async addIngredientToFormula(data: InsertFormulaIngredient): Promise<FormulaIngredient> {
    const [newFormulaIngredient] = await db
      .insert(formulaIngredients)
      .values(data)
      .returning();
    return newFormulaIngredient;
  }

  async removeIngredientFromFormula(formulaId: string, ingredientId: string): Promise<void> {
    await db
      .delete(formulaIngredients)
      .where(
        and(
          eq(formulaIngredients.formulaId, formulaId),
          eq(formulaIngredients.ingredientId, ingredientId)
        )
      );
  }

  async updateFormulaIngredient(
    formulaId: string, 
    ingredientId: string, 
    data: Partial<InsertFormulaIngredient>
  ): Promise<FormulaIngredient> {
    const [updatedFormulaIngredient] = await db
      .update(formulaIngredients)
      .set({ ...data, updatedAt: new Date() })
      .where(
        and(
          eq(formulaIngredients.formulaId, formulaId),
          eq(formulaIngredients.ingredientId, ingredientId)
        )
      )
      .returning();
    return updatedFormulaIngredient;
  }

  async listFormulaIngredients(formulaId: string): Promise<FormulaIngredient[]> {
    return await db
      .select()
      .from(formulaIngredients)
      .where(eq(formulaIngredients.formulaId, formulaId));
  }

  // Design operations
  async createDesign(design: InsertDesign): Promise<Design> {
    const [newDesign] = await db.insert(designs).values(design).returning();
    return newDesign;
  }

  async getDesign(id: string): Promise<Design | undefined> {
    const [design] = await db.select().from(designs).where(eq(designs.id, id));
    return design;
  }

  async updateDesign(id: string, data: Partial<InsertDesign>): Promise<Design> {
    const [updatedDesign] = await db
      .update(designs)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(designs.id, id))
      .returning();
    return updatedDesign;
  }

  async listDesignsByProduct(productId: string): Promise<Design[]> {
    return await db
      .select()
      .from(designs)
      .where(eq(designs.productId, productId))
      .orderBy(desc(designs.version));
  }

  // ANVISA operations
  async createAnvisaNotification(data: InsertAnvisaNotification): Promise<AnvisaNotification> {
    const [newAnvisaNotification] = await db
      .insert(anvisaNotifications)
      .values(data)
      .returning();
    return newAnvisaNotification;
  }

  async getAnvisaNotification(id: string): Promise<AnvisaNotification | undefined> {
    const [anvisaNotification] = await db
      .select()
      .from(anvisaNotifications)
      .where(eq(anvisaNotifications.id, id));
    return anvisaNotification;
  }

  async updateAnvisaNotification(
    id: string, 
    data: Partial<InsertAnvisaNotification>
  ): Promise<AnvisaNotification> {
    const [updatedAnvisaNotification] = await db
      .update(anvisaNotifications)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(anvisaNotifications.id, id))
      .returning();
    return updatedAnvisaNotification;
  }

  async listAnvisaNotificationsByProject(projectId: string): Promise<AnvisaNotification[]> {
    return await db
      .select()
      .from(anvisaNotifications)
      .where(eq(anvisaNotifications.projectId, projectId))
      .orderBy(desc(anvisaNotifications.createdAt));
  }

  // Production operations
  async createProductionRecord(data: InsertProductionRecord): Promise<ProductionRecord> {
    const [newProductionRecord] = await db
      .insert(productionRecords)
      .values(data)
      .returning();
    return newProductionRecord;
  }

  async getProductionRecord(id: string): Promise<ProductionRecord | undefined> {
    const [productionRecord] = await db
      .select()
      .from(productionRecords)
      .where(eq(productionRecords.id, id));
    return productionRecord;
  }

  async updateProductionRecord(
    id: string, 
    data: Partial<InsertProductionRecord>
  ): Promise<ProductionRecord> {
    const [updatedProductionRecord] = await db
      .update(productionRecords)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(productionRecords.id, id))
      .returning();
    return updatedProductionRecord;
  }

  async listProductionRecordsByProduct(productId: string): Promise<ProductionRecord[]> {
    return await db
      .select()
      .from(productionRecords)
      .where(eq(productionRecords.productId, productId))
      .orderBy(desc(productionRecords.createdAt));
  }

  // Labeling operations
  async createLabelingRecord(data: InsertLabelingRecord): Promise<LabelingRecord> {
    const [newLabelingRecord] = await db
      .insert(labelingRecords)
      .values(data)
      .returning();
    return newLabelingRecord;
  }

  async getLabelingRecord(id: string): Promise<LabelingRecord | undefined> {
    const [labelingRecord] = await db
      .select()
      .from(labelingRecords)
      .where(eq(labelingRecords.id, id));
    return labelingRecord;
  }

  async updateLabelingRecord(
    id: string, 
    data: Partial<InsertLabelingRecord>
  ): Promise<LabelingRecord> {
    const [updatedLabelingRecord] = await db
      .update(labelingRecords)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(labelingRecords.id, id))
      .returning();
    return updatedLabelingRecord;
  }

  async listLabelingRecordsByProduct(productId: string): Promise<LabelingRecord[]> {
    return await db
      .select()
      .from(labelingRecords)
      .where(eq(labelingRecords.productId, productId))
      .orderBy(desc(labelingRecords.createdAt));
  }

  // Shipping operations
  async createShippingRecord(data: InsertShippingRecord): Promise<ShippingRecord> {
    const [newShippingRecord] = await db
      .insert(shippingRecords)
      .values(data)
      .returning();
    return newShippingRecord;
  }

  async getShippingRecord(id: string): Promise<ShippingRecord | undefined> {
    const [shippingRecord] = await db
      .select()
      .from(shippingRecords)
      .where(eq(shippingRecords.id, id));
    return shippingRecord;
  }

  async updateShippingRecord(
    id: string, 
    data: Partial<InsertShippingRecord>
  ): Promise<ShippingRecord> {
    const [updatedShippingRecord] = await db
      .update(shippingRecords)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(shippingRecords.id, id))
      .returning();
    return updatedShippingRecord;
  }

  async listShippingRecordsByProduct(productId: string): Promise<ShippingRecord[]> {
    return await db
      .select()
      .from(shippingRecords)
      .where(eq(shippingRecords.productId, productId))
      .orderBy(desc(shippingRecords.createdAt));
  }

  // Activity operations
  async recordActivity(activity: InsertActivity): Promise<Activity> {
    const [newActivity] = await db
      .insert(activities)
      .values(activity)
      .returning();
    return newActivity;
  }

  async listActivitiesByProject(projectId: string): Promise<Activity[]> {
    return await db
      .select()
      .from(activities)
      .where(eq(activities.projectId, projectId))
      .orderBy(desc(activities.createdAt));
  }

  // Comment operations
  async createComment(comment: InsertComment): Promise<Comment> {
    const [newComment] = await db
      .insert(comments)
      .values(comment)
      .returning();
    return newComment;
  }

  async listCommentsByProject(projectId: string): Promise<Comment[]> {
    return await db
      .select()
      .from(comments)
      .where(eq(comments.projectId, projectId))
      .orderBy(asc(comments.createdAt));
  }

  async listCommentsByFormula(formulaId: string): Promise<Comment[]> {
    return await db
      .select()
      .from(comments)
      .where(eq(comments.formulaId, formulaId))
      .orderBy(asc(comments.createdAt));
  }

  async listCommentsByDesign(designId: string): Promise<Comment[]> {
    return await db
      .select()
      .from(comments)
      .where(eq(comments.designId, designId))
      .orderBy(asc(comments.createdAt));
  }

  async listCommentsByAnvisa(anvisaId: string): Promise<Comment[]> {
    return await db
      .select()
      .from(comments)
      .where(eq(comments.anvisaNotificationId, anvisaId))
      .orderBy(asc(comments.createdAt));
  }

  // Notification operations
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db
      .insert(notifications)
      .values(notification)
      .returning();
    return newNotification;
  }

  async getNotification(id: string): Promise<Notification | undefined> {
    const [notification] = await db
      .select()
      .from(notifications)
      .where(eq(notifications.id, id));
    return notification;
  }

  async markNotificationAsRead(id: string): Promise<Notification> {
    const [updatedNotification] = await db
      .update(notifications)
      .set({ read: true, updatedAt: new Date() })
      .where(eq(notifications.id, id))
      .returning();
    return updatedNotification;
  }

  async listNotificationsByUser(userId: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.receiverId, userId))
      .orderBy(desc(notifications.createdAt));
  }
}

export const storage = new DatabaseStorage();
