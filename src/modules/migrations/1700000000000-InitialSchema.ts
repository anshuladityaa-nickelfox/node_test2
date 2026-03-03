import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableColumn } from 'typeorm';
import { RoleEnum } from '@common/enums/role.enum';

export class InitialSchema1700000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create 'roles' table
    await queryRunner.createTable(
      new Table({
        name: 'roles',
        columns: [
          {
            name: 'id',
            type: 'text', // Changed from varchar to text for SQLite UUIDs
            isPrimary: true,
            // Removed generationStrategy and default as TypeORM handles UUID generation for entities,
            // and 'uuid_generate_v4()' is PostgreSQL specific.
          },
          {
            name: 'name',
            type: 'varchar',
            isUnique: true, // Rule 49
            isNullable: false,
          },
          {
            name: 'description',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'createdAt',
            type: 'text', // Changed from datetime to text for SQLite
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updatedAt',
            type: 'text', // Changed from datetime to text for SQLite
            default: 'CURRENT_TIMESTAMP',
            // Removed onUpdate: 'CURRENT_TIMESTAMP' for SQLite compatibility in migrations
          },
        ],
      }),
      true,
    );

    // Seed initial roles
    await queryRunner.manager
      .createQueryBuilder()
      .insert()
      .into('roles')
      .values([
        { id: crypto.randomUUID(), name: RoleEnum.ADMIN, description: 'Administrator role with full access' }, // Rule 14
        { id: crypto.randomUUID(), name: RoleEnum.MANAGER, description: 'Manager role with elevated privileges' },
        { id: crypto.randomUUID(), name: RoleEnum.VIEWER, description: 'Viewer role with read-only access' },
      ])
      .execute();

    // Create 'users' table
    await queryRunner.createTable(
      new Table({
        name: 'users',
        columns: [
          {
            name: 'id',
            type: 'text', // Changed from varchar to text for SQLite UUIDs
            isPrimary: true,
            // Removed generationStrategy and default
          },
          {
            name: 'email',
            type: 'varchar',
            isUnique: true, // Rule 49
            isNullable: false,
          },
          {
            name: 'passwordHash',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'firstName',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'lastName',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'isActive',
            type: 'boolean',
            default: true,
          },
          {
            name: 'createdAt',
            type: 'text', // Changed from datetime to text for SQLite
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updatedAt',
            type: 'text', // Changed from datetime to text for SQLite
            default: 'CURRENT_TIMESTAMP',
            // Removed onUpdate: 'CURRENT_TIMESTAMP' for SQLite compatibility in migrations
          },
        ],
      }),
      true,
    );

    // Create 'user_roles' join table
    await queryRunner.createTable(
      new Table({
        name: 'user_roles',
        columns: [
          {
            name: 'userId',
            type: 'text', // Changed from varchar to text for SQLite UUIDs
            isPrimary: true,
          },
          {
            name: 'roleId',
            type: 'text', // Changed from varchar to text for SQLite UUIDs
            isPrimary: true,
          },
        ],
      }),
      true,
    );

    // Add foreign key for userId in user_roles
    await queryRunner.createForeignKey(
      'user_roles',
      new TableForeignKey({
        columnNames: ['userId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

    // Add foreign key for roleId in user_roles
    await queryRunner.createForeignKey(
      'user_roles',
      new TableForeignKey({
        columnNames: ['roleId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'roles',
        onDelete: 'CASCADE',
      }),
    );

    // Create 'refresh_tokens' table
    await queryRunner.createTable(
      new Table({
        name: 'refresh_tokens',
        columns: [
          {
            name: 'id',
            type: 'text', // Changed from varchar to text for SQLite UUIDs
            isPrimary: true,
            // Removed generationStrategy and default
          },
          {
            name: 'userId',
            type: 'text', // Changed from varchar to text for SQLite UUIDs
            isNullable: false,
          },
          {
            name: 'token',
            type: 'text', // Changed from varchar to text for SQLite
            isUnique: true, // Rule 49
            isNullable: false,
          },
          {
            name: 'expiresAt',
            type: 'text', // Changed from datetime to text for SQLite
            isNullable: false,
          },
          {
            name: 'createdAt',
            type: 'text', // Changed from datetime to text for SQLite
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Add foreign key for userId in refresh_tokens
    await queryRunner.createForeignKey(
      'refresh_tokens',
      new TableForeignKey({
        columnNames: ['userId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

    // Create 'file_uploads' table
    await queryRunner.createTable(
      new Table({
        name: 'file_uploads',
        columns: [
          {
            name: 'id',
            type: 'text', // Changed from varchar to text for SQLite UUIDs
            isPrimary: true,
            // Removed generationStrategy and default
          },
          {
            name: 'filename',
            type: 'varchar', // Keep varchar for filename, length is fine
            isNullable: false,
          },
          {
            name: 'mimetype',
            type: 'varchar', // Keep varchar for mimetype, length is fine
            isNullable: false,
          },
          {
            name: 'size',
            type: 'integer',
            isNullable: false,
          },
          {
            name: 'path',
            type: 'varchar', // Keep varchar for path, length is fine
            isNullable: false,
          },
          {
            name: 'userId',
            type: 'text', // Changed from varchar to text for SQLite UUIDs
            isNullable: true, // Can be null if not associated with a user
          },
          {
            name: 'createdAt',
            type: 'text', // Changed from datetime to text for SQLite
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Add foreign key for userId in file_uploads
    await queryRunner.createForeignKey(
      'file_uploads',
      new TableForeignKey({
        columnNames: ['userId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'SET NULL', // If user is deleted, set userId to NULL
      }),
    );

    // Create 'notifications' table
    await queryRunner.createTable(
      new Table({
        name: 'notifications',
        columns: [
          {
            name: 'id',
            type: 'text', // Changed from varchar to text for SQLite UUIDs
            isPrimary: true,
            // Removed generationStrategy and default
          },
          {
            name: 'userId',
            type: 'text', // Changed from varchar to text for SQLite UUIDs
            isNullable: false,
          },
          {
            name: 'type',
            type: 'varchar', // Keep varchar for type, length is fine
            isNullable: false,
          },
          {
            name: 'message',
            type: 'text',
            isNullable: false,
          },
          {
            name: 'read',
            type: 'boolean',
            default: false,
          },
          {
            name: 'createdAt',
            type: 'text', // Changed from datetime to text for SQLite
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updatedAt',
            type: 'text', // Changed from datetime to text for SQLite
            default: 'CURRENT_TIMESTAMP',
            // Removed onUpdate: 'CURRENT_TIMESTAMP' for SQLite compatibility in migrations
          },
        ],
      }),
      true,
    );

    // Add foreign key for userId in notifications
    await queryRunner.createForeignKey(
      'notifications',
      new TableForeignKey({
        columnNames: ['userId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign keys first
    const userRolesTable = await queryRunner.getTable('user_roles');
    const userRolesUserIdForeignKey = userRolesTable?.foreignKeys.find(fk => fk.columnNames.indexOf('userId') !== -1);
    if (userRolesUserIdForeignKey) {
      await queryRunner.dropForeignKey('user_roles', userRolesUserIdForeignKey);
    }
    const userRolesRoleIdForeignKey = userRolesTable?.foreignKeys.find(fk => fk.columnNames.indexOf('roleId') !== -1);
    if (userRolesRoleIdForeignKey) {
      await queryRunner.dropForeignKey('user_roles', userRolesRoleIdForeignKey);
    }

    const refreshTokensTable = await queryRunner.getTable('refresh_tokens');
    const refreshTokensUserIdForeignKey = refreshTokensTable?.foreignKeys.find(fk => fk.columnNames.indexOf('userId') !== -1);
    if (refreshTokensUserIdForeignKey) {
      await queryRunner.dropForeignKey('refresh_tokens', refreshTokensUserIdForeignKey);
    }

    const fileUploadsTable = await queryRunner.getTable('file_uploads');
    const fileUploadsUserIdForeignKey = fileUploadsTable?.foreignKeys.find(fk => fk.columnNames.indexOf('userId') !== -1);
    if (fileUploadsUserIdForeignKey) {
      await queryRunner.dropForeignKey('file_uploads', fileUploadsUserIdForeignKey);
    }

    const notificationsTable = await queryRunner.getTable('notifications');
    const notificationsUserIdForeignKey = notificationsTable?.foreignKeys.find(fk => fk.columnNames.indexOf('userId') !== -1);
    if (notificationsUserIdForeignKey) {
      await queryRunner.dropForeignKey('notifications', notificationsUserIdForeignKey);
    }

    // Drop tables in reverse order of creation
    await queryRunner.dropTable('notifications');
    await queryRunner.dropTable('file_uploads');
    await queryRunner.dropTable('refresh_tokens');
    await queryRunner.dropTable('user_roles');
    await queryRunner.dropTable('users');
    await queryRunner.dropTable('roles');
  }
}
