// services/user-authentication-service/src/services/AddressService.ts
import { AddressRepository } from "../repositories";
import { IAddress } from "../models";
import { UserService } from "./user.service";
import { Types } from "mongoose";
import { AppError } from "../error/AppError";
import { PaginationParams } from "../interfaces";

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

export class AddressService {

    /**
     * Singleton instance and dependencies
     */
    private static instance: AddressService;
    private addressRepository: AddressRepository;
    private userService: UserService;

    /**
     * Private constructor initializes all dependencies
     */
    private constructor() {
        this.addressRepository = AddressRepository.getInstance();
        this.userService = UserService.getInstance();
    }

    /**
     * Get singleton instance of AddressService
     * @returns AddressService instance
     */
    public static getInstance(): AddressService {
        if (!AddressService.instance) {
            AddressService.instance = new AddressService();
        }
        return AddressService.instance;
    }

    /**
     * Create new address for user
     * @param userId - User ObjectId
     * @param addressData - Address creation data
     * @returns Created address document
     */
    async createAddress(userId: Types.ObjectId, addressData: Partial<IAddress>): Promise<IAddress> {
        /**
         * Validate user ID
         */
        if (!userId) {
            throw AppError.badRequestError('User ID is required');
        }

        /**
         * Verify user exists
         */
        const user = await this.userService.getUserById(userId, false);
        if (!user) {
            throw AppError.notFoundError('User not found');
        }

        /**
         * Validate required address fields
         */
        if (!addressData.line1 || !addressData.city || !addressData.state || !addressData.country || !addressData.zipCode) {
            throw AppError.validationError('Address line1, city, state, country, and zipCode are required');
        }

        /**
         * Prepare address data
         */
        const addressDataWithUser = {
            ...addressData,
            userId
        } as Partial<IAddress>;

        /**
         * Create address
         */
        const address = await this.addressRepository.createAddress(addressDataWithUser);
        if (!address) {
            throw AppError.internalServerError('Failed to create address');
        }

        /**
         * Add address reference to user
         */
        await this.userService.updateProfile(userId, {
            $push: { addresses: address._id }
        });

        return address;
    }

    /**
     * Get address by ID
     * @param addressId - Address ObjectId
     * @param userId - Optional user ID for ownership check
     * @param populateUser - Whether to populate user reference
     * @returns Address document or null
     */
    async getAddressById(addressId: Types.ObjectId, userId?: Types.ObjectId, populateUser: boolean = false): Promise<IAddress | null> {
        /**
         * Validate address ID
         */
        if (!addressId) {
            throw AppError.badRequestError('Address ID is required');
        }

        /**
         * Fetch address
         */
        const address = await this.addressRepository.findById(addressId, populateUser);
        if (!address) {
            throw AppError.notFoundError('Address not found');
        }

        /**
         * Verify ownership if userId provided
         */
        if (userId && address.userId.toString() !== userId.toString()) {
            throw AppError.authorizationError('Address does not belong to this user');
        }

        return address;
    }

    /**
     * Get all addresses for user with pagination
     * @param userId - User ObjectId
     * @param params - Pagination parameters
     * @returns Paginated addresses for user
     */
    async getUserAddresses(userId: Types.ObjectId, params: PaginationParams): Promise<PaginatedAddresses> {
        /**
         * Validate user ID
         */
        if (!userId) {
            throw AppError.badRequestError('User ID is required');
        }

        /**
         * Verify user exists
         */
        const user = await this.userService.getUserById(userId, false);
        if (!user) {
            throw AppError.notFoundError('User not found');
        }

        /**
         * Validate pagination params
         */
        if (!params.page || !params.limit) {
            params.page = params.page || 1;
            params.limit = params.limit || 10;
        }

        /**
         * Fetch paginated addresses
         */
        const result = await this.addressRepository.getPaginatedAddressesByUser(userId, params);
        return result;
    }

    /**
     * Get all addresses with pagination and filters
     * @param params - Pagination and filter parameters
     * @returns Paginated addresses with metadata
     */
    async getAllAddresses(params: PaginationParams): Promise<PaginatedAddresses> {
        /**
         * Validate pagination params
         */
        if (!params.page || !params.limit) {
            params.page = params.page || 1;
            params.limit = params.limit || 10;
        }

        /**
         * Fetch paginated addresses
         */
        const result = await this.addressRepository.getAllAddresses(params);
        return result;
    }

    /**
     * Update existing address for user
     * @param addressId - Address ObjectId
     * @param userId - User ObjectId
     * @param updates - Address update data
     * @param currentVersion - Address current version
     * @returns Updated address document
     */
    async updateAddress(
        addressId: Types.ObjectId,
        userId: Types.ObjectId,
        updates: Partial<IAddress>,
        currentVersion?: number
    ): Promise<IAddress> {
        /**
         * Validate input
         */
        if (!addressId || !userId) {
            throw AppError.badRequestError('Address ID and User ID are required');
        }

        /**
         * Get existing address for ownership check
         */
        const existingAddress = await this.getAddressById(addressId, userId, false);

        /**
         * Validate required fields for update
         */
        if (updates.line1 && !updates.line1.trim()) {
            throw AppError.validationError('Address line1 cannot be empty');
        }

        if (updates.city && !updates.city.trim()) {
            throw AppError.validationError('City cannot be empty');
        }

        /**
         * Remove undefined values
         */
        const updateData: any = {};
        Object.keys(updates).forEach(key => {
            if (updates[key] !== undefined && key !== 'userId') {
                updateData[key] = updates[key];
            }
        });

        /**
         * Update address with version control
         */
        const updatedAddress = await this.addressRepository.updateAddress(
            addressId,
            updateData,
            currentVersion
        );

        if (!updatedAddress) {
            throw currentVersion
                ? AppError.conflictError('Address version conflict - please refresh and try again')
                : AppError.notFoundError('Address not found');
        }

        return updatedAddress;
    }

    /**
     * Delete address by ID with user verification
     * @param addressId - Address ObjectId
     * @param userId - User ObjectId
     * @param currentVersion - Address current version
     * @returns Deleted address document
     */
    async deleteAddress(addressId: Types.ObjectId, userId: Types.ObjectId, currentVersion?: number): Promise<IAddress> {
        /**
         * Validate input
         */
        if (!addressId || !userId) {
            throw AppError.badRequestError('Address ID and User ID are required');
        }

        /**
         * Verify address belongs to user
         */
        const existingAddress = await this.getAddressById(addressId, userId, false);
        if (!existingAddress) {
            throw AppError.notFoundError('Address not found');
        }

        /**
         * Remove from user's address array
         */
        await this.userService.updateProfile(userId, {
            $pull: { addresses: addressId }
        });

        /**
         * Delete address with version control
         */
        const deletedAddress = await this.addressRepository.deleteAddress(addressId, currentVersion);
        if (!deletedAddress) {
            throw currentVersion
                ? AppError.conflictError('Address version conflict - cannot delete')
                : AppError.notFoundError('Address not found');
        }

        return deletedAddress;
    }

    /**
     * Set address as primary for user
     * @param addressId - Address ObjectId
     * @param userId - User ObjectId
     * @returns Updated primary address
     */
    async setAsPrimary(addressId: Types.ObjectId, userId: Types.ObjectId): Promise<IAddress> {
        /**
         * Validate input
         */
        if (!addressId || !userId) {
            throw AppError.badRequestError('Address ID and User ID are required');
        }

        /**
         * Verify address belongs to user
         */
        const address = await this.getAddressById(addressId, userId, false);
        if (!address) {
            throw AppError.notFoundError('Address not found');
        }

        /**
         * Set as primary (repository handles cascade)
         */
        const primaryAddress = await this.addressRepository.setAsPrimary(addressId, userId);
        if (!primaryAddress) {
            throw AppError.internalServerError('Failed to set primary address');
        }

        return primaryAddress;
    }

    /**
     * Search addresses by partial address details
     * @param searchTerm - Search term for address fields
     * @param userId - Optional user filter
     * @returns Matching addresses
     */
    async searchAddresses(searchTerm: string, userId?: Types.ObjectId): Promise<IAddress[]> {
        /**
         * Validate search term
         */
        if (!searchTerm || searchTerm.trim().length < 2) {
            throw AppError.badRequestError('Search term must be at least 2 characters');
        }

        /**
         * Search addresses
         */
        const addresses = await this.addressRepository.searchAddresses(searchTerm, userId);

        /**
         * Apply ownership filter if userId provided
         */
        if (userId) {
            const userAddresses = addresses.filter(address =>
                address.userId.toString() === userId.toString()
            );
            return userAddresses;
        }

        return addresses;
    }

    /**
     * Get primary/default address for user
     * @param userId - User ObjectId
     * @returns Primary address or most recent address
     */
    async getPrimaryAddress(userId: Types.ObjectId): Promise<IAddress | null> {
        /**
         * Validate user ID
         */
        if (!userId) {
            throw AppError.badRequestError('User ID is required');
        }

        /**
         * Verify user exists
         */
        const user = await this.userService.getUserById(userId, false);
        if (!user) {
            throw AppError.notFoundError('User not found');
        }

        /**
         * Get primary address
         */
        const primaryAddress = await this.addressRepository.getPrimaryAddress(userId);
        return primaryAddress;
    }

    /**
     * Get address statistics
     * @returns Address statistics object
     */
    async getAddressStats(): Promise<{
        totalAddresses: number;
        addressesByCountry: Record<string, number>;
        primaryAddresses: number;
        usersWithAddresses: number;
    }> {
        /**
         * Fetch address statistics
         */
        const stats = await this.addressRepository.getAddressStats();
        return stats;
    }
}