import { 
  pgTable, 
  text, 
  serial, 
  integer,
  boolean, 
  timestamp, 
  uuid, 
  pgEnum,
  doublePrecision,
  foreignKey,
  primaryKey
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Enums
export const userRoleEnum = pgEnum('user_role', [
  'ADMIN', 
  'PROJECT_MANAGER', 
  'SELLER', 
  'LAB_TECHNICIAN', 
  'DESIGNER', 
  'ANVISA_NOTIFIER', 
  'PRODUCTION', 
  'LABELING', 
  'SHIPPING'
]);

export const projectStatusEnum = pgEnum('project_status', [
  'SALES',
  'FORMULA_DEVELOPMENT',
  'DESIGN',
  'ANVISA_NOTIFICATION',
  'PRODUCTION',
  'LABELING',
  'SHIPPING',
  'COMPLETED',
  'CANCELLED'
]);

export const priorityEnum = pgEnum('priority', [
  'LOW',
  'MEDIUM',
  'HIGH',
  'URGENT'
]);

export const productStatusEnum = pgEnum('product_status', [
  'FORMULA_PENDING',
  'FORMULA_IN_DEVELOPMENT',
  'FORMULA_APPROVED',
  'DESIGN_PENDING',
  'DESIGN_IN_DEVELOPMENT',
  'DESIGN_APPROVED',
  'ANVISA_PENDING',
  'ANVISA_SUBMITTED',
  'ANVISA_APPROVED',
  'PRODUCTION_PENDING',
  'PRODUCTION_IN_PROGRESS',
  'PRODUCTION_COMPLETED',
  'LABELING_PENDING',
  'LABELING_COMPLETED',
  'SHIPPING_PENDING',
  'SHIPPING_COMPLETED'
]);

export const volumeUnitEnum = pgEnum('volume_unit', [
  'ML',
  'L',
  'G',
  'KG'
]);

export const formulaStatusEnum = pgEnum('formula_status', [
  'DRAFT',
  'SAMPLE_PRODUCED',
  'SAMPLE_SENT',
  'APPROVED',
  'REJECTED'
]);

export const designStatusEnum = pgEnum('design_status', [
  'DRAFT',
  'UNDER_REVIEW',
  'APPROVED',
  'REJECTED'
]);

export const anvisaStatusEnum = pgEnum('anvisa_status', [
  'PENDING',
  'SUBMITTED',
  'PAYMENT_PENDING',
  'PAYMENT_CONFIRMED',
  'APPROVED',
  'REJECTED'
]);

export const productionStatusEnum = pgEnum('production_status', [
  'SCHEDULED',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED'
]);

export const labelingStatusEnum = pgEnum('labeling_status', [
  'PENDING',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED'
]);

export const shippingStatusEnum = pgEnum('shipping_status', [
  'PENDING',
  'PACKAGING',
  'READY_FOR_PICKUP',
  'COMPLETED'
]);

export const entityTypeEnum = pgEnum('entity_type', [
  'PROJECT',
  'PRODUCT',
  'FORMULA',
  'DESIGN',
  'ANVISA',
  'PRODUCTION',
  'LABELING',
  'SHIPPING'
]);

export const notificationTypeEnum = pgEnum('notification_type', [
  'INFO',
  'SUCCESS',
  'WARNING',
  'ERROR'
]);

// Users table
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  username: text('username').notNull().unique(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  password: text('password').notNull(),
  role: userRoleEnum('role').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  active: boolean('active').default(true).notNull()
});

export const usersRelations = relations(users, ({ many }) => ({
  managedProjects: many(projects, { relationName: 'ProjectManager' }),
  salesProjects: many(projects, { relationName: 'ProjectSeller' }),
  formulasCreated: many(formulas),
  designsCreated: many(designs),
  anvisaProcesses: many(anvisaNotifications),
  productionRecords: many(productionRecords),
  labelingRecords: many(labelingRecords),
  shippingRecords: many(shippingRecords),
  receivedNotifications: many(notifications, { relationName: 'NotificationReceiver' }),
  sentNotifications: many(notifications, { relationName: 'NotificationSender' }),
  comments: many(comments),
  activities: many(activities)
}));

// Clients table
export const clients = pgTable('clients', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  cnpj: text('cnpj').notNull().unique(),
  email: text('email'),
  phone: text('phone'),
  address: text('address'),
  contactName: text('contact_name'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  active: boolean('active').default(true).notNull()
});

export const clientsRelations = relations(clients, ({ many }) => ({
  projects: many(projects)
}));

// Projects table
export const projects = pgTable('projects', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  status: projectStatusEnum('status').default('SALES').notNull(),
  priority: priorityEnum('priority').default('MEDIUM').notNull(),
  clientId: uuid('client_id').notNull().references(() => clients.id),
  managerId: uuid('manager_id').references(() => users.id),
  sellerId: uuid('seller_id').notNull().references(() => users.id),
  startDate: timestamp('start_date').defaultNow().notNull(),
  expectedEndDate: timestamp('expected_end_date'),
  completedDate: timestamp('completed_date'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const projectsRelations = relations(projects, ({ one, many }) => ({
  client: one(clients, {
    fields: [projects.clientId],
    references: [clients.id]
  }),
  manager: one(users, {
    fields: [projects.managerId],
    references: [users.id],
    relationName: 'ProjectManager'
  }),
  seller: one(users, {
    fields: [projects.sellerId],
    references: [users.id],
    relationName: 'ProjectSeller'
  }),
  products: many(products),
  activities: many(activities),
  comments: many(comments),
  notifications: many(notifications),
  anvisaProcesses: many(anvisaNotifications),
  productionRecords: many(productionRecords),
  labelingRecords: many(labelingRecords),
  shippingRecords: many(shippingRecords)
}));

// Packaging table
export const packagings = pgTable('packagings', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  material: text('material').notNull(),
  capacity: doublePrecision('capacity').notNull(),
  capacityUnit: volumeUnitEnum('capacity_unit').notNull(),
  price: doublePrecision('price').notNull(),
  supplier: text('supplier'),
  imageUrl: text('image_url'),
  height: doublePrecision('height'),
  width: doublePrecision('width'),
  depth: doublePrecision('depth'),
  labelWidth: doublePrecision('label_width'),
  labelHeight: doublePrecision('label_height'),
  stock: integer('stock').default(0).notNull(),
  active: boolean('active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const packagingsRelations = relations(packagings, ({ many }) => ({
  products: many(products)
}));

// Products table
export const products = pgTable('products', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  volume: doublePrecision('volume').notNull(),
  volumeUnit: volumeUnitEnum('volume_unit').notNull(),
  quantity: integer('quantity').notNull(),
  status: productStatusEnum('status').default('FORMULA_PENDING').notNull(),
  projectId: uuid('project_id').notNull().references(() => projects.id),
  packagingId: uuid('packaging_id').notNull().references(() => packagings.id),
  approvedFormulaId: uuid('approved_formula_id').references(() => formulas.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const productsRelations = relations(products, ({ one, many }) => ({
  project: one(projects, {
    fields: [products.projectId],
    references: [projects.id]
  }),
  packaging: one(packagings, {
    fields: [products.packagingId],
    references: [packagings.id]
  }),
  approvedFormula: one(formulas, {
    fields: [products.approvedFormulaId],
    references: [formulas.id],
    relationName: 'ApprovedFormula'
  }),
  formulas: many(formulas, { relationName: 'ProductFormulas' }),
  designs: many(designs),
  productionRecords: many(productionRecords),
  labelingRecords: many(labelingRecords),
  shippingRecords: many(shippingRecords)
}));

// Ingredients table
export const ingredientTypeEnum = pgEnum('ingredient_type', [
  'AGUA',
  'ATIVOS_ESPECIAIS',
  'CONSERVANTE',
  'EMOLIENTE',
  'EMULSIONANTE',
  'ESSENCIA',
  'ESFOLIANTE',
  'FILTRO_SOLAR',
  'TENSOATIVO',
  'OUTRO'
]);

export const ingredients = pgTable('ingredients', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  inciName: text('inci_name').notNull(),
  quantity: doublePrecision('quantity').default(0).notNull(),
  unit: text('unit').notNull(),
  price: doublePrecision('price').notNull(),
  type: ingredientTypeEnum('type').notNull(),
  stock: doublePrecision('stock').default(0).notNull(),
  supplier: text('supplier'),
  active: boolean('active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const ingredientsRelations = relations(ingredients, ({ many }) => ({
  formulaItems: many(formulaIngredients)
}));

// Formulas table
export const formulas = pgTable('formulas', {
  id: uuid('id').defaultRandom().primaryKey(),
  version: integer('version').default(1).notNull(),
  name: text('name').notNull(),
  description: text('description'),
  status: formulaStatusEnum('status').default('DRAFT').notNull(),
  productId: uuid('product_id').notNull().references(() => products.id),
  creatorId: uuid('creator_id').notNull().references(() => users.id),
  totalCost: doublePrecision('total_cost').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  sampleProduced: boolean('sample_produced').default(false).notNull(),
  sampleSentDate: timestamp('sample_sent_date'),
  approvalDate: timestamp('approval_date')
});

export const formulasRelations = relations(formulas, ({ one, many }) => ({
  product: one(products, {
    fields: [formulas.productId],
    references: [products.id],
    relationName: 'ProductFormulas'
  }),
  creator: one(users, {
    fields: [formulas.creatorId],
    references: [users.id]
  }),
  ingredients: many(formulaIngredients),
  approvedForProduct: one(products, {
    fields: [formulas.id],
    references: [products.approvedFormulaId],
    relationName: 'ApprovedFormula'
  }),
  comments: many(comments)
}));

// Formula-Ingredient relation table
export const formulaIngredients = pgTable('formula_ingredients', {
  formulaId: uuid('formula_id').notNull().references(() => formulas.id, { onDelete: 'cascade' }),
  ingredientId: uuid('ingredient_id').notNull().references(() => ingredients.id),
  percentage: doublePrecision('percentage').notNull(),
  grams: doublePrecision('grams').notNull(),
  cost: doublePrecision('cost').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
}, (table) => {
  return {
    pk: primaryKey({ columns: [table.formulaId, table.ingredientId] })
  };
});

export const formulaIngredientsRelations = relations(formulaIngredients, ({ one }) => ({
  formula: one(formulas, {
    fields: [formulaIngredients.formulaId],
    references: [formulas.id]
  }),
  ingredient: one(ingredients, {
    fields: [formulaIngredients.ingredientId],
    references: [ingredients.id]
  })
}));

// Designs table
export const designs = pgTable('designs', {
  id: uuid('id').defaultRandom().primaryKey(),
  version: integer('version').default(1).notNull(),
  name: text('name').notNull(),
  description: text('description'),
  status: designStatusEnum('status').default('DRAFT').notNull(),
  productId: uuid('product_id').notNull().references(() => products.id),
  designerId: uuid('designer_id').notNull().references(() => users.id),
  mockupUrl: text('mockup_url'),
  labelFileUrl: text('label_file_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  approvalDate: timestamp('approval_date')
});

export const designsRelations = relations(designs, ({ one, many }) => ({
  product: one(products, {
    fields: [designs.productId],
    references: [products.id]
  }),
  designer: one(users, {
    fields: [designs.designerId],
    references: [users.id]
  }),
  comments: many(comments)
}));

// ANVISA Notifications table
export const anvisaNotifications = pgTable('anvisa_notifications', {
  id: uuid('id').defaultRandom().primaryKey(),
  projectId: uuid('project_id').notNull().references(() => projects.id),
  notifierId: uuid('notifier_id').notNull().references(() => users.id),
  processNumber: text('process_number'),
  status: anvisaStatusEnum('status').default('PENDING').notNull(),
  paymentSlipUrl: text('payment_slip_url'),
  paymentSlipCode: text('payment_slip_code'),
  paymentDueDate: timestamp('payment_due_date'),
  paymentDate: timestamp('payment_date'),
  notificationDate: timestamp('notification_date'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const anvisaNotificationsRelations = relations(anvisaNotifications, ({ one, many }) => ({
  project: one(projects, {
    fields: [anvisaNotifications.projectId],
    references: [projects.id]
  }),
  notifier: one(users, {
    fields: [anvisaNotifications.notifierId],
    references: [users.id]
  }),
  comments: many(comments)
}));

// Production Records table
export const productionRecords = pgTable('production_records', {
  id: uuid('id').defaultRandom().primaryKey(),
  projectId: uuid('project_id').notNull().references(() => projects.id),
  productId: uuid('product_id').notNull().references(() => products.id),
  operatorId: uuid('operator_id').notNull().references(() => users.id),
  batchNumber: text('batch_number').notNull().unique(),
  quantity: integer('quantity').notNull(),
  startDate: timestamp('start_date').notNull(),
  endDate: timestamp('end_date'),
  notes: text('notes'),
  status: productionStatusEnum('status').default('SCHEDULED').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const productionRecordsRelations = relations(productionRecords, ({ one }) => ({
  project: one(projects, {
    fields: [productionRecords.projectId],
    references: [projects.id]
  }),
  product: one(products, {
    fields: [productionRecords.productId],
    references: [products.id]
  }),
  operator: one(users, {
    fields: [productionRecords.operatorId],
    references: [users.id]
  })
}));

// Labeling Records table
export const labelingRecords = pgTable('labeling_records', {
  id: uuid('id').defaultRandom().primaryKey(),
  projectId: uuid('project_id').notNull().references(() => projects.id),
  productId: uuid('product_id').notNull().references(() => products.id),
  operatorId: uuid('operator_id').notNull().references(() => users.id),
  batchNumber: text('batch_number').notNull(),
  quantity: integer('quantity').notNull(),
  startDate: timestamp('start_date').notNull(),
  endDate: timestamp('end_date'),
  status: labelingStatusEnum('status').default('PENDING').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const labelingRecordsRelations = relations(labelingRecords, ({ one }) => ({
  project: one(projects, {
    fields: [labelingRecords.projectId],
    references: [projects.id]
  }),
  product: one(products, {
    fields: [labelingRecords.productId],
    references: [products.id]
  }),
  operator: one(users, {
    fields: [labelingRecords.operatorId],
    references: [users.id]
  })
}));

// Shipping Records table
export const shippingRecords = pgTable('shipping_records', {
  id: uuid('id').defaultRandom().primaryKey(),
  projectId: uuid('project_id').notNull().references(() => projects.id),
  productId: uuid('product_id').notNull().references(() => products.id),
  operatorId: uuid('operator_id').notNull().references(() => users.id),
  batchNumber: text('batch_number').notNull(),
  quantity: integer('quantity').notNull(),
  packagingDate: timestamp('packaging_date').notNull(),
  readyForPickupDate: timestamp('ready_for_pickup_date'),
  status: shippingStatusEnum('status').default('PENDING').notNull(),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const shippingRecordsRelations = relations(shippingRecords, ({ one }) => ({
  project: one(projects, {
    fields: [shippingRecords.projectId],
    references: [projects.id]
  }),
  product: one(products, {
    fields: [shippingRecords.productId],
    references: [products.id]
  }),
  operator: one(users, {
    fields: [shippingRecords.operatorId],
    references: [users.id]
  })
}));

// Activities table (for history)
export const activities = pgTable('activities', {
  id: uuid('id').defaultRandom().primaryKey(),
  projectId: uuid('project_id').notNull().references(() => projects.id),
  userId: uuid('user_id').notNull().references(() => users.id),
  action: text('action').notNull(),
  description: text('description'),
  entityType: entityTypeEnum('entity_type').notNull(),
  entityId: uuid('entity_id').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const activitiesRelations = relations(activities, ({ one }) => ({
  project: one(projects, {
    fields: [activities.projectId],
    references: [projects.id]
  }),
  user: one(users, {
    fields: [activities.userId],
    references: [users.id]
  })
}));

// Comments table
export const comments = pgTable('comments', {
  id: uuid('id').defaultRandom().primaryKey(),
  content: text('content').notNull(),
  userId: uuid('user_id').notNull().references(() => users.id),
  projectId: uuid('project_id').references(() => projects.id),
  formulaId: uuid('formula_id').references(() => formulas.id),
  designId: uuid('design_id').references(() => designs.id),
  anvisaNotificationId: uuid('anvisa_notification_id').references(() => anvisaNotifications.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const commentsRelations = relations(comments, ({ one }) => ({
  user: one(users, {
    fields: [comments.userId],
    references: [users.id]
  }),
  project: one(projects, {
    fields: [comments.projectId],
    references: [projects.id]
  }),
  formula: one(formulas, {
    fields: [comments.formulaId],
    references: [formulas.id]
  }),
  design: one(designs, {
    fields: [comments.designId],
    references: [designs.id]
  }),
  anvisaNotification: one(anvisaNotifications, {
    fields: [comments.anvisaNotificationId],
    references: [anvisaNotifications.id]
  })
}));

// Notifications table
export const notifications = pgTable('notifications', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  message: text('message').notNull(),
  type: notificationTypeEnum('type').notNull(),
  read: boolean('read').default(false).notNull(),
  projectId: uuid('project_id').references(() => projects.id),
  senderId: uuid('sender_id').notNull().references(() => users.id),
  receiverId: uuid('receiver_id').notNull().references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const notificationsRelations = relations(notifications, ({ one }) => ({
  project: one(projects, {
    fields: [notifications.projectId],
    references: [projects.id]
  }),
  sender: one(users, {
    fields: [notifications.senderId],
    references: [users.id],
    relationName: 'NotificationSender'
  }),
  receiver: one(users, {
    fields: [notifications.receiverId],
    references: [users.id],
    relationName: 'NotificationReceiver'
  })
}));

// Schemas for validation and insertion
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export const insertClientSchema = createInsertSchema(clients).omit({ id: true, createdAt: true, updatedAt: true });
export const insertProjectSchema = createInsertSchema(projects).omit({ id: true, createdAt: true, updatedAt: true });
export const insertProductSchema = createInsertSchema(products).omit({ id: true, createdAt: true, updatedAt: true });
export const insertPackagingSchema = createInsertSchema(packagings).omit({ id: true, createdAt: true, updatedAt: true });
export const insertIngredientSchema = createInsertSchema(ingredients).omit({ id: true, createdAt: true, updatedAt: true });
export const insertFormulaSchema = createInsertSchema(formulas).omit({ id: true, createdAt: true, updatedAt: true });
export const insertFormulaIngredientSchema = createInsertSchema(formulaIngredients).omit({ createdAt: true, updatedAt: true });
export const insertDesignSchema = createInsertSchema(designs).omit({ id: true, createdAt: true, updatedAt: true });
export const insertAnvisaNotificationSchema = createInsertSchema(anvisaNotifications).omit({ id: true, createdAt: true, updatedAt: true });
export const insertProductionRecordSchema = createInsertSchema(productionRecords).omit({ id: true, createdAt: true, updatedAt: true });
export const insertLabelingRecordSchema = createInsertSchema(labelingRecords).omit({ id: true, createdAt: true, updatedAt: true });
export const insertShippingRecordSchema = createInsertSchema(shippingRecords).omit({ id: true, createdAt: true, updatedAt: true });
export const insertActivitySchema = createInsertSchema(activities).omit({ id: true, createdAt: true });
export const insertCommentSchema = createInsertSchema(comments).omit({ id: true, createdAt: true, updatedAt: true });
export const insertNotificationSchema = createInsertSchema(notifications).omit({ id: true, createdAt: true, updatedAt: true });

// Type definitions
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Client = typeof clients.$inferSelect;
export type InsertClient = z.infer<typeof insertClientSchema>;

export type Project = typeof projects.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;

export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;

export type Packaging = typeof packagings.$inferSelect;
export type InsertPackaging = z.infer<typeof insertPackagingSchema>;

export type Ingredient = typeof ingredients.$inferSelect;
export type InsertIngredient = z.infer<typeof insertIngredientSchema>;

export type Formula = typeof formulas.$inferSelect;
export type InsertFormula = z.infer<typeof insertFormulaSchema>;

export type FormulaIngredient = typeof formulaIngredients.$inferSelect;
export type InsertFormulaIngredient = z.infer<typeof insertFormulaIngredientSchema>;

export type Design = typeof designs.$inferSelect;
export type InsertDesign = z.infer<typeof insertDesignSchema>;

export type AnvisaNotification = typeof anvisaNotifications.$inferSelect;
export type InsertAnvisaNotification = z.infer<typeof insertAnvisaNotificationSchema>;

export type ProductionRecord = typeof productionRecords.$inferSelect;
export type InsertProductionRecord = z.infer<typeof insertProductionRecordSchema>;

export type LabelingRecord = typeof labelingRecords.$inferSelect;
export type InsertLabelingRecord = z.infer<typeof insertLabelingRecordSchema>;

export type ShippingRecord = typeof shippingRecords.$inferSelect;
export type InsertShippingRecord = z.infer<typeof insertShippingRecordSchema>;

export type Activity = typeof activities.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;

export type Comment = typeof comments.$inferSelect;
export type InsertComment = z.infer<typeof insertCommentSchema>;

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
