import { IAddress, AddressModel } from '../models';
import { Types } from "mongoose";
import { getPagination, buildPaginationMeta } from '../utils';
import { PaginationParams } from '../interfaces';
import { AppError } from '../error/AppError';

interface PaginatedAddresses {
    data: IAddress[];
    pagination: {
        currentPage: number;
        totalPages: number;
        totalCount: number;
        hasPrevPage: boolean;
        hasNextPage: boolean;
        limit: number;
    };
}

export class AddressRepository {
    /**
     * Singleton instance
     */
    private static instance: AddressRepository;

    /**
     * Private constructor
     */
    private constructor() { }

    /**
     * Get singleton instance
     * @returns AddressRepository instance
     */
    public static getInstance(): AddressRepository {
        if (!AddressRepository.instance) {
            AddressRepository.instance = new AddressRepository();
        }
        return AddressRepository.instance;
    }

    /**
     * Create new address document
     * @param addressData - Address creation data
     * @returns Created address document
     */
    public async createAddress(addressData: Partial<IAddress>): Promise<IAddress> {
        try {
            const address = new AddressModel(addressData);
            return await address.save();
        } catch (error) {
            throw new AppError('Failed to create address', 500);
        }
    }

    /**
     * Find address by ID with optional population
     * @param addressId - Address ObjectId
     * @param populateUser - Whether to populate user reference
     * @returns Address document or null
     */
    public async findById(addressId: Types.ObjectId, populateUser: boolean = false): Promise<IAddress | null> {
        try {
            if (!addressId) {
                throw new AppError('Address ID is required', 400);
            }

            let query = AddressModel.findById(addressId);

            if (populateUser) {
                query = query.populate('userId', 'firstName lastName email');
            }

            const address = await query.lean();

            if (!address) {
                throw new AppError('Address not found', 404);
            }

            return address;
        } catch (error) {
            if (error instanceof AppError) {
                throw error;
            }
            throw new AppError('Failed to fetch address', 500);
        }
    }

    /**
     * Find address by user ID
     * @param userId - User ObjectId
     * @returns Array of addresses for user
     */
    public async findByUserId(userId: Types.ObjectId): Promise<IAddress[]> {
        try {
            if (!userId) {
                throw new AppError('User ID is required', 400);
            }

            return await AddressModel.find({ userId }).sort({ createdAt: -1 }).lean();
        } catch (error) {
            throw new AppError('Failed to fetch user addresses', 500);
        }
    }

    /**
     * Get all addresses with pagination, search, and filtering
     * @param params - Pagination and filter parameters
     * @returns Paginated addresses with metadata
     */
    public async getAllAddresses(params: any) {
        try {
            const { skip, limit, currentPage } = getPagination(params);
            const query: any = {};

            // Apply city search
            if (params.search) {
                query.city = { $regex: params.search, $options: 'i' };
            }

            // Apply country filter
            if (params.country) {
                query.country = params.country;
            }

            // Apply state filter
            if (params.state) {
                query.state = params.state;
            }

            // Build sort options
            const sortOptions: any = {};
            if (params.sortBy) {
                const sortOrder = params.sortOrder === 'desc' ? -1 : 1;
                sortOptions[params.sortBy] = sortOrder;
            } else {
                sortOptions.createdAt = -1; // Default sort by newest first
            }

            const [addresses, totalCount] = await Promise.all([
                AddressModel.find(query)
                    .sort(sortOptions)
                    .skip(skip)
                    .limit(limit)
                    .populate('userId', 'firstName lastName email')
                    .lean(),
                AddressModel.countDocuments(query)
            ]);

            const paginationMeta = buildPaginationMeta({ skip, limit, currentPage }, totalCount);

            return {
                data: addresses,
                pagination: {
                    currentPage,
                    totalPages: paginationMeta.totalPages,
                    totalCount,
                    hasPrevPage: paginationMeta.hasPrevPage,
                    hasNextPage: paginationMeta.hasNextPage,
                    limit
                }
            };
        } catch (error) {
            throw new AppError('Failed to fetch addresses', 500);
        }
    }

    /**
     * Get paginated addresses for specific user
     * @param userId - User ObjectId
     * @param params - Pagination parameters
     * @returns Paginated addresses for user
     */
    public async getPaginatedAddressesByUser(userId: Types.ObjectId, params: PaginationParams): Promise<PaginatedAddresses> {
        try {
            if (!userId) {
                throw new AppError('User ID is required', 400);
            }

            const { skip, limit, currentPage } = getPagination(params);
            const query: any = { userId };

            // Apply label search
            if (params.search) {
                query.label = { $regex: params.search, $options: 'i' };
            }

            // Build sort options
            const sortOptions: any = {};
            if (params.sortBy) {
                const sortOrder = params.sortOrder === 'desc' ? -1 : 1;
                sortOptions[params.sortBy] = sortOrder;
            } else {
                sortOptions.createdAt = -1;
            }

            const [addresses, totalCount] = await Promise.all([
                AddressModel.find(query)
                    .sort(sortOptions)
                    .skip(skip)
                    .limit(limit)
                    .lean(),
                AddressModel.countDocuments(query)
            ]);

            const paginationMeta = buildPaginationMeta({ skip, limit, currentPage }, totalCount);

            return {
                data: addresses,
                pagination: {
                    currentPage,
                    totalPages: paginationMeta.totalPages,
                    totalCount,
                    hasPrevPage: paginationMeta.hasPrevPage,
                    hasNextPage: paginationMeta.hasNextPage,
                    limit
                }
            };
        } catch (error) {
            throw new AppError('Failed to fetch user addresses', 500);
        }
    }

    /**
     * Update address with version control
     * @param addressId - Address ObjectId
     * @param updates - Update data
     * @param currentVersion - Current document version for optimistic locking
     * @returns Updated address document
     */
    public async updateAddress(
        addressId: Types.ObjectId,
        updates: Partial<IAddress>,
        currentVersion?: number
    ): Promise<IAddress> {
        try {
            if (!addressId) {
                throw new AppError('Address ID is required', 400);
            }

            // Remove undefined values
            const updateData: any = {};
            Object.keys(updates).forEach(key => {
                if ((updates as any)[key] !== undefined && key !== 'userId') {
                    updateData[key] = (updates as any)[key];
                }
            });

            // Build version query
            const query: any = { _id: addressId };
            if (currentVersion !== undefined) {
                query.__v = currentVersion;
            }

            const updatedAddress = await AddressModel.findOneAndUpdate(
                query,
                {
                    $set: updateData,
                    $inc: { __v: 1 }
                },
                {
                    new: true,
                    runValidators: true
                }
            );

            if (!updatedAddress) {
                throw new AppError(
                    currentVersion ? 'Address version conflict - please refresh and try again' : 'Address not found',
                    currentVersion ? 409 : 404
                );
            }

            return updatedAddress;
        } catch (error) {
            if (error instanceof AppError) {
                throw error;
            }
            throw new AppError('Failed to update address', 500);
        }
    }

    /**
     * Delete address with version control
     * @param addressId - Address ObjectId
     * @param currentVersion - Current document version
     * @returns Deleted address document
     */
    public async deleteAddress(addressId: Types.ObjectId, currentVersion?: number): Promise<IAddress | null> {
        try {
            if (!addressId) {
                throw new AppError('Address ID is required', 400);
            }

            const query: any = { _id: addressId };
            if (currentVersion !== undefined) {
                query.__v = currentVersion;
            }

            const deletedAddress = await AddressModel.findOneAndDelete(query);

            if (!deletedAddress) {
                throw new AppError(
                    currentVersion ? 'Address version conflict - cannot delete' : 'Address not found',
                    currentVersion ? 409 : 404
                );
            }

            return deletedAddress;
        } catch (error) {
            if (error instanceof AppError) {
                throw error;
            }
            throw new AppError('Failed to delete address', 500);
        }
    }

    /**
     * Delete all addresses for a user
     * @param userId - User ObjectId
     * @returns Number of deleted addresses
     */
    public async deleteByUserId(userId: Types.ObjectId): Promise<number> {
        try {
            if (!userId) {
                throw new AppError('User ID is required', 400);
            }

            const result = await AddressModel.deleteMany({ userId });
            return result.deletedCount || 0;
        } catch (error) {
            throw new AppError('Failed to delete user addresses', 500);
        }
    }

    /**
     * Set address as primary (optional feature)
     * @param addressId - Address ObjectId
     * @param userId - User ObjectId
     * @returns Updated address
     */
    public async setAsPrimary(addressId: Types.ObjectId, userId: Types.ObjectId): Promise<IAddress> {
        try {
            if (!addressId || !userId) {
                throw new AppError('Address ID and User ID are required', 400);
            }

            // Verify address belongs to user
            const address = await this.findById(addressId);
            if (!address || address.userId.toString() !== userId.toString()) {
                throw new AppError('Address not found or does not belong to user', 404);
            }

            // Update all other addresses for this user to remove primary flag
            await AddressModel.updateMany(
                { userId, _id: { $ne: addressId } },
                { $set: { isPrimary: false } }
            );

            // Set this address as primary
            const primaryAddress = await this.updateAddress(addressId, {
                isPrimary: true,
                label: 'Primary'
            });

            return primaryAddress;
        } catch (error) {
            if (error instanceof AppError) {
                throw error;
            }
            throw new AppError('Failed to set primary address', 500);
        }
    }

    /**
     * Search addresses by partial address details
     * @param searchTerm - Search term for address fields
     * @param userId - Optional user filter
     * @returns Matching addresses
     */
    public async searchAddresses(searchTerm: string, userId?: Types.ObjectId): Promise<IAddress[]> {
        try {
            if (!searchTerm) {
                throw new AppError('Search term is required', 400);
            }

            const query: any = {
                $or: [
                    { line1: { $regex: searchTerm, $options: 'i' } },
                    { line2: { $regex: searchTerm, $options: 'i' } },
                    { city: { $regex: searchTerm, $options: 'i' } },
                    { state: { $regex: searchTerm, $options: 'i' } },
                    { zipCode: { $regex: searchTerm, $options: 'i' } }
                ]
            };

            if (userId) {
                query.userId = userId;
            }

            return await AddressModel.find(query).populate('userId', 'firstName lastName').lean();
        } catch (error) {
            if (error instanceof AppError) {
                throw error;
            }
            throw new AppError('Failed to search addresses', 500);
        }
    }

    /**
     * Get address statistics
     * @returns Address statistics object
     */
    public async getAddressStats(): Promise<{
        totalAddresses: number;
        addressesByCountry: Record<string, number>;
        primaryAddresses: number;
        usersWithAddresses: number;
    }> {
        try {
            const [totalAddresses, primaryAddresses, usersWithAddresses] = await Promise.all([
                AddressModel.countDocuments(),
                AddressModel.countDocuments({ isPrimary: true }),
                AddressModel.distinct('userId').then(userIds => userIds.length)
            ]);

            const addressesByCountry = await AddressModel.aggregate([
                { $group: { _id: '$country', count: { $sum: 1 } } },
                { $sort: { count: -1 } }
            ]);

            return {
                totalAddresses,
                primaryAddresses,
                usersWithAddresses,
                addressesByCountry: Object.fromEntries(
                    addressesByCountry.map((item: any) => [item._id, item.count])
                )
            };
        } catch (error) {
            throw new AppError('Failed to fetch address statistics', 500);
        }
    }

    /**
     * Get default/primary address for user
     * @param userId - User ObjectId
     * @returns Primary address or most recent address
     */
    public async getPrimaryAddress(userId: Types.ObjectId): Promise<IAddress | null> {
        try {
            if (!userId) {
                throw new AppError('User ID is required', 400);
            }

            // First try to find primary address
            let primaryAddress = await AddressModel.findOne({
                userId,
                isPrimary: true
            }).lean();

            // If no primary, get most recent
            if (!primaryAddress) {
                primaryAddress = await AddressModel.findOne({ userId })
                    .sort({ createdAt: -1 })
                    .lean();
            }

            return primaryAddress || null;
        } catch (error) {
            throw new AppError('Failed to fetch primary address', 500);
        }
    }
}