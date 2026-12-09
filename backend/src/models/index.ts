import {
  DataTypes,
  Model,
  type CreationOptional,
  type ForeignKey,
  type InferAttributes,
  type InferCreationAttributes
} from 'sequelize';
import { sequelize } from '../config/db';

export const TASK_STATUSES = ['todo', 'in_progress', 'done'] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export class User extends Model<
  InferAttributes<User>,
  InferCreationAttributes<User>
> {
  declare id: CreationOptional<number>;
  declare email: string;
  declare passwordHash: string;
  declare emailVerifiedAt: CreationOptional<Date | null>;
  declare verificationCodeHash: CreationOptional<string | null>;
  declare verificationExpiresAt: CreationOptional<Date | null>;
  declare verificationSentAt: CreationOptional<Date | null>;
  declare verificationAttempts: CreationOptional<number>;
  declare resetCodeHash: CreationOptional<string | null>;
  declare resetExpiresAt: CreationOptional<Date | null>;
  declare resetSentAt: CreationOptional<Date | null>;
  declare resetAttempts: CreationOptional<number>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}
User.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    passwordHash: {
      type: DataTypes.STRING,
      allowNull: false
    },
    emailVerifiedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    verificationCodeHash: {
      type: DataTypes.STRING,
      allowNull: true
    },
    verificationExpiresAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    verificationSentAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    verificationAttempts: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    resetCodeHash: {
      type: DataTypes.STRING,
      allowNull: true
    },
    resetExpiresAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    resetSentAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    resetAttempts: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE
  },
  {
    sequelize,
    tableName: 'users',
    underscored: true,
    defaultScope: {
      attributes: { exclude: ['passwordHash', 'verificationCodeHash', 'resetCodeHash'] }
    },
    scopes: {
      withSecrets: {
        attributes: { include: ['passwordHash', 'verificationCodeHash', 'resetCodeHash'] }
      }
    }
  }
);
export class Task extends Model<
  InferAttributes<Task>,
  InferCreationAttributes<Task>
> {
  declare id: CreationOptional<number>;
  declare title: string;
  declare description: string | null;
  declare status: CreationOptional<TaskStatus>;
  declare userId: ForeignKey<number>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}
Task.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM(...TASK_STATUSES),
      allowNull: false,
      defaultValue: 'todo'
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE
  },
  {
    sequelize,
    tableName: 'tasks',
    underscored: true
  }
);
User.hasMany(Task, { foreignKey: 'userId', as: 'tasks', onDelete: 'CASCADE' });
Task.belongsTo(User, { foreignKey: 'userId', as: 'user' });

