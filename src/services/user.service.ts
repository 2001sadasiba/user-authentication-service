import { UserRepository } from "../repositories";
import { IUser } from "../models";
import { PasswordUtils } from "../utils";
import { Types } from "mongoose";

export class UserService {

    /**
     * 
     */
    private static instance: UserService;
    private userRepository: UserRepository;
    private passwordUtils: PasswordUtils;

    /**
     * 
     */
    private constructor() {
        this.userRepository = UserRepository.getInstance();
        this.passwordUtils = PasswordUtils.getInstance();
    }

    /**
     * 
     * @returns 
     */
    public static getInstance(): UserService {
        if (!UserService.instance) {
            UserService.instance = new UserService();
        }
        return UserService.instance;
    }
    /**
      * 
      * @param data 
      * @returns 
      */
    async createUser(data: Partial<IUser>): Promise<IUser> {

        const usersWithRole = await this.userRepository.findByRole(data.role as string);
        if (data.role === 'admin' && usersWithRole.length > 0) {
            throw new Error("Admin already exist");
        }

        const userWithEmail = await this.userRepository.findByEmail(data.email as string);
        if (userWithEmail) {
            throw new Error("User already exist");
        }

        if (!data.password) throw new Error('Password is required');
        const hashedPassword = await this.passwordUtils.hashPassword(data.password);
        const user = await this.userRepository.createUser({
            ...data,
            password: hashedPassword,
        });
        return user;
    }

    /**
     * 
     */
    async updateProfile(
        userId: Types.ObjectId,
        updates: Partial<{ firstName: string; middleName?: string; lastName: string; password: string }>
    ): Promise<IUser | null> {
        const updateData: any = { ...updates };

        if (updates.password) {
            const hashedPassword = await this.passwordUtils.hashPassword(updates.password);
            updateData.password = hashedPassword;
        }

        return await this.userRepository.updateUserById(userId, updateData);
    }

    /**
     * Verify password
     */
    async verifyPassword(inputPassword: string, hashedPassword: string): Promise<boolean> {
        const passwordUtils = PasswordUtils.getInstance();
        return await passwordUtils.comparePassword(inputPassword, hashedPassword);
    }

    /**
     * Get User by email
     * @param email 
     * @returns 
     */
    public async userAuthenticate(email: string, password: string,): Promise<IUser | null> {

        if (!email) {
            throw new Error("Email not found");
        }

        const user = await this.userRepository.findByEmail(email);
        if (!user) {
            throw new Error ("User not found");
        }

        const userStatus = await this.userRepository.checkStatus(email);
        if (userStatus!.status === 'deactive') {
            throw new Error("User is not active or deleted");
        }

        const passwordValid = await this.verifyPassword(password, user!.password);
        if (!passwordValid) {
            throw new Error("Password validation failed");
        }
        return await this.userRepository.findByEmail(email);
    }

    /**
     * Get user by ID
     * @param userId 
     * @returns 
     */
    public async getUserById(userId: Types.ObjectId): Promise<IUser | null> {
        if (!userId) {
            throw new Error("UserId not found");
        }
        return await this.userRepository.findById(userId);
    }

    /**
     * 
     */
    public async getAllUsers(): Promise<IUser[]> {
        return await this.userRepository.findAllUsers();
    }

}