import { Injectable, CanActivate, ExecutionContext, Logger } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '@common/decorators/roles.decorator';
import { RoleEnum } from '@common/enums/role.enum';
import { User } from '@modules/users/entities/user.entity'; // Rule 37, 45
import { Role } from '@modules/users/entities/role.entity'; // Rule 37, 45

@Injectable()
export class RolesGuard implements CanActivate {
  private readonly logger = new Logger(RolesGuard.name);

  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<RoleEnum[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();

    if (!user || !user.roles) {
      this.logger.warn(`User or user roles not found in request for ${context.getClass().name}.${context.getHandler().name}`);
      return false;
    }

    const hasRole = user.roles.some((role: Role) => requiredRoles.includes(role.name)); // Rule 24

    if (!hasRole) {
      this.logger.warn(`User ${user.email} does not have required roles: ${requiredRoles.join(', ')}`);
    }

    return hasRole;
  }
}
