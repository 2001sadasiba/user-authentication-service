import { IUser, UserModel } from '../models';
import { Types } from "mongoose";
import { getPagination, buildPaginationMeta } from '../utils';
import { PaginationParams } from '../interfaces';

interface PaginatedUsers {
  data: IUser[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalCount: number;
    hasPrevPage: boolean;
    hasNextPage: boolean;
    limit: number;
  };
}

export class UserRepository {
  /**
   * Singleton instance
   */
  private static instance: UserRepository;

  /**
   * Private constructor
   */
  private constructor() { }

  /**
   * Get singleton instance
   * @returns UserRepository instance
   */
  public static getInstance(): UserRepository {
    if (!UserRepository.instance) {
      UserRepository.instance = new UserRepository();
    }
    return UserRepository.instance;
  }

  /**
   * Create new user document
   * @param userData - User creation data
   * @returns Created user document
   */
  public async createUser(userData: Partial<IUser>): Promise<IUser> {
    const user = new UserModel(userData);
    return await user.save();
  }

  /**
   * Check user status by email
   * @param userEmail - User email
   * @returns User document or null
   */
  public async checkStatus(userEmail: string) {
    return await UserModel.findOne({ email: userEmail });
  }

  /**
   * Find user by email
   * @param email - User email
   * @returns User document or null
   */
  public async findByEmail(email: string): Promise<IUser | null> {
    return await UserModel.findOne({ email });
  }

  /**
   * Find users by role
   * @param userRole - User role
   * @returns Array of users
   */
  public async findByRole(userRole: string): Promise<IUser[]> {
    return await UserModel.find({ role: userRole });
  }

  /**
   * Find user by ID
   * @param userId - User ObjectId
   * @returns User document or null
   */
  public async findById(userId: Types.ObjectId): Promise<IUser | null> {
    if (!userId) {
      return null;
    }
    return await UserModel.findById(userId).populate('addresses').lean();
  }

  /**
   * Get all users
   * @returns Array of users
   */
  public async getAllUsers(): Promise<IUser[]> {
    return await UserModel.find();
  }

  /**
   * Delete user by ID
   * @param userId - User ID string
   * @returns Deleted user document or null
   */
  public async deleteById(userId: string): Promise<IUser | null> {
    if (!userId) {
      return null;
    }
    return await UserModel.findByIdAndDelete(userId);
  }

  /**
   * Update user by ID
   * @param userId - User ObjectId
   * @param updates - Update data
   * @returns Updated user document or null
   */
  public async updateUserById(userId: Types.ObjectId, updates: Partial<IUser>): Promise<IUser | null> {
    if (!userId) {
      return null;
    }
    return await UserModel.findByIdAndUpdate(userId, updates, { new: true });
  }

  /**
   * Find all users
   * @returns Array of users
   */
  public async findAllUsers(): Promise<IUser[]> {
    return await UserModel.find();
  }

  /**
   * Get paginated users with filters
   * @param params - Pagination and filter parameters
   * @returns Paginated users with metadata
   */
  public async getPaginatedUsers(params: any): Promise<PaginatedUsers> {
    const { skip, limit, currentPage } = getPagination(params);
    const query: any = {};

    if (params.search) {
      query.$or = [
        { firstName: { $regex: params.search, $options: 'i' } },
        { lastName: { $regex: params.search, $options: 'i' } },
        { email: { $regex: params.search, $options: 'i' } }
      ];
    }

    if (params.role) {
      query.role = params.role;
    }

    if (params.status) {
      query.status = params.status;
    }

    const sortOptions: any = {};
    if (params.sortBy) {
      const sortOrder = params.sortOrder === 'desc' ? -1 : 1;
      sortOptions[params.sortBy] = sortOrder;
    } else {
      sortOptions.createdAt = -1;
    }

    const [users, totalCount] = await Promise.all([
      UserModel.find(query)
        .sort(sortOptions)
        .skip(skip)
        .limit(limit)
        .populate('addresses')
        .lean(),
      UserModel.countDocuments(query)
    ]);

    const paginationMeta = buildPaginationMeta({ skip, limit, currentPage }, totalCount);

    return {
      data: users,
      pagination: {
        currentPage,
        totalPages: paginationMeta.totalPages,
        totalCount,
        hasPrevPage: paginationMeta.hasPrevPage,
        hasNextPage: paginationMeta.hasNextPage,
        limit
      }
    };
  }

  /**
   * Get paginated users by role
   * @param role - User role
   * @param params - Pagination parameters
   * @returns Paginated users with metadata
   */
  public async getPaginatedUsersByRole(role: string, params: PaginationParams): Promise<PaginatedUsers> {
    const { skip, limit, currentPage } = getPagination(params);
    const query: any = { role };

    if (params.search) {
      query.$and = [
        { role },
        {
          $or: [
            { firstName: { $regex: params.search, $options: 'i' } },
            { lastName: { $regex: params.search, $options: 'i' } },
            { email: { $regex: params.search, $options: 'i' } }
          ]
        }
      ];
    }

    const [users, totalCount] = await Promise.all([
      UserModel.find(query)
        .skip(skip)
        .limit(limit)
        .populate('addresses')
        .lean(),
      UserModel.countDocuments(query)
    ]);

    const paginationMeta = buildPaginationMeta({ skip, limit, currentPage }, totalCount);

    return {
      data: users,
      pagination: {
        currentPage,
        totalPages: paginationMeta.totalPages,
        totalCount,
        hasPrevPage: paginationMeta.hasPrevPage,
        hasNextPage: paginationMeta.hasNextPage,
        limit
      }
    };
  }

  /**
   * Get paginated active users
   * @param params - Pagination parameters
   * @returns Paginated active users with metadata
   */
  public async getPaginatedActiveUsers(params: PaginationParams): Promise<PaginatedUsers> {
    const { skip, limit, currentPage } = getPagination(params);
    const query: any = { status: 'active' };

    if (params.search) {
      query.$and = [
        { status: 'active' },
        {
          $or: [
            { firstName: { $regex: params.search, $options: 'i' } },
            { lastName: { $regex: params.search, $options: 'i' } },
            { email: { $regex: params.search, $options: 'i' } }
          ]
        }
      ];
    }

    const [users, totalCount] = await Promise.all([
      UserModel.find(query)
        .skip(skip)
        .limit(limit)
        .populate('addresses')
        .lean(),
      UserModel.countDocuments(query)
    ]);

    const paginationMeta = buildPaginationMeta({ skip, limit, currentPage }, totalCount);

    return {
      data: users,
      pagination: {
        currentPage,
        totalPages: paginationMeta.totalPages,
        totalCount,
        hasPrevPage: paginationMeta.hasPrevPage,
        hasNextPage: paginationMeta.hasNextPage,
        limit
      }
    };
  }

  /**
   * Update user with address array operations
   * @param userId - User ObjectId
   * @param updates - Update data
   * @param currentVersion - Current document version
   * @returns Updated user document
   */
  public async updateUserWithAddresses(
    userId: Types.ObjectId,
    updates: Partial<IUser>,
    currentVersion?: number
  ): Promise<IUser | null> {
    const query: any = { _id: userId };
    if (currentVersion !== undefined) {
      query.__v = currentVersion;
    }

    return await UserModel.findOneAndUpdate(
      query,
      {
        $set: updates,
        $inc: { __v: 1 }
      },
      { new: true, runValidators: true }
    );
  }

  /**
   * Add address to user's address array
   * @param userId - User ObjectId
   * @param addressId - Address ObjectId
   * @returns Updated user document
   */
  public async addAddressToUser(userId: Types.ObjectId, addressId: Types.ObjectId): Promise<IUser | null> {
    if (!userId || !addressId) {
      return null;
    }

    return await UserModel.findByIdAndUpdate(
      userId,
      { $push: { addresses: addressId } },
      { new: true }
    );
  }

  /**
   * Remove address from user's address array
   * @param userId - User ObjectId
   * @param addressId - Address ObjectId
   * @returns Updated user document
   */
  public async removeAddressFromUser(userId: Types.ObjectId, addressId: Types.ObjectId): Promise<IUser | null> {
    if (!userId || !addressId) {
      return null;
    }

    return await UserModel.findByIdAndUpdate(
      userId,
      { $pull: { addresses: addressId } },
      { new: true }
    );
  }
}