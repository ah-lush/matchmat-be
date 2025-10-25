import { Prisma } from '@prisma/client';

export class ApiFeatures {
  private where: Prisma.UserWhereInput = {};
  private select: Prisma.UserSelect | undefined;
  private orderBy: Prisma.UserOrderByWithRelationInput | undefined;
  private skip: number = 0;
  private take: number = 10;

  constructor(private query: Record<string, any>) {
    this.initializeDefaults();
  }


  private initializeDefaults(): void {
    this.skip = Math.max(0, parseInt(this.query.skip) || 0);
    this.take = Math.min(100, Math.max(1, parseInt(this.query.limit) || 10));
  }

  /**
   * Build WHERE clause with filters
   * Supports: exact match, enum, boolean, string contains
   */
  filter(filterConfig: FilterConfig[]): this {
    filterConfig.forEach((config) => {
      const queryValue = this.query[config.field];

      // Skip empty values - this allows optional filtering
      if (queryValue === undefined || queryValue === '' || queryValue === null) {
        return;
      }

      switch (config.type) {
        case 'enum':
          // Validate enum value
          if (config.enumValues && !config.enumValues.includes(queryValue)) {
            throw new Error(
              `Invalid value for ${config.field}. Allowed values: ${config.enumValues.join(', ')}`,
            );
          }
          this.where[config.field] = queryValue;
          break;

        case 'boolean':
          const boolValue = queryValue === 'true' || queryValue === true;
          this.where[config.field] = boolValue;
          break;

        case 'string':
          this.where[config.field] = {
            contains: queryValue,
            mode: 'insensitive',
          };
          break;

        case 'exact':
          this.where[config.field] = queryValue;
          break;

        case 'number':
          this.where[config.field] = parseInt(queryValue);
          break;

        case 'range':
          const [min, max] = (queryValue as string).split('-').map(Number);
          this.where[config.field] = {
            gte: min || undefined,
            lte: max || undefined,
          };
          break;
      }
    });

    return this;
  }

  /**
   * Full-text search across multiple fields
   */
  search(searchFields: string[]): this {
    const searchValue = this.query.search;

    if (!searchValue || searchValue.trim() === '') {
      return this;
    }

    const searchConditions = searchFields.map((field) => ({
      [field]: {
        contains: searchValue,
        mode: 'insensitive',
      },
    }));

    this.where = {
      ...this.where,
      OR: searchConditions,
    };

    return this;
  }

  /**
   * Add sorting
   */
  sort(defaultSort: string = 'createdAt'): this {
    const sortBy = this.query.sortBy || defaultSort;
    const sortOrder = (this.query.sortOrder || 'desc').toLowerCase();

    if (!['asc', 'desc'].includes(sortOrder)) {
      throw new Error('sortOrder must be "asc" or "desc"');
    }

    this.orderBy = {
      [sortBy]: sortOrder,
    };

    return this;
  }

  /**
   * Select specific fields only
   */
  selectFields(allowedFields: string[]): this {
    const fields = this.query.fields
      ?.split(',')
      .filter((f: string) => allowedFields.includes(f.trim()));

    if (fields && fields.length > 0) {
      const selectObj = {};
      fields.forEach((field: string) => {
        selectObj[field.trim()] = true;
      });
      this.select = selectObj as any;
    }

    return this;
  }

  /**
   * Apply pagination
   */
  paginate(): this {
    // Already set in constructor
    return this;
  }

  /**
   * Get the built query object for Prisma
   */
  build() {
    return {
      where: this.where,
      select: this.select,
      orderBy: this.orderBy,
      skip: this.skip,
      take: this.take,
    };
  }

  /**
   * Get pagination metadata
   */
  getPaginationMeta(total: number) {
    return {
      skip: this.skip,
      limit: this.take,
      total,
      hasMore: this.skip + this.take < total,
      pages: Math.ceil(total / this.take),
      currentPage: Math.floor(this.skip / this.take) + 1,
    };
  }
}

/**
 * Configuration for each filterable field
 */
export interface FilterConfig {
  field: string;
  type: 'enum' | 'boolean' | 'string' | 'exact' | 'number' | 'range';
  enumValues?: string[];
  searchable?: boolean;
}

/**
 * Helper function to create filter configurations
 */
export class FilterBuilder {
  static enum(field: string, values: string[]): FilterConfig {
    return { field, type: 'enum', enumValues: values };
  }

  static boolean(field: string): FilterConfig {
    return { field, type: 'boolean' };
  }

  static string(field: string): FilterConfig {
    return { field, type: 'string' };
  }

  static exact(field: string): FilterConfig {
    return { field, type: 'exact' };
  }

  static number(field: string): FilterConfig {
    return { field, type: 'number' };
  }

  static range(field: string): FilterConfig {
    return { field, type: 'range' };
  }
}
