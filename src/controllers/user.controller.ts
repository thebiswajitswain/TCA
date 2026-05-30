import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.model";
import { AuthRequest } from "../types/auth.types";

const registerUser = async (req: Request, res: Response): Promise<void> => {
    try {
        const { name, email, password } = req.body;

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            res.status(400).json({ success: false, message: "User already exists", });
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({ name, email, password: hashedPassword });

        res.status(201).json({ success: true, message: "User registered successfully", data: user, });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error", });
    }
};


const loginUser = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email, });

        if (!user) {
            res.status(400).json({ success: false, message: "Invalid credentials", });
            return;
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            res.status(400).json({ success: false, message: "Invalid credentials", });
            return;
        }

        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET as string, { expiresIn: "7d" });
        res.status(200).json({ success: true, message: "Login successful", token, });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error", });
    }
};

export const getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const user = await User.findById(req.userId).select("-password");

        if (!user) {
            res.status(404).json({ success: false, message: "User not found", });
            return;
        }

        res.status(200).json({ success: true, data: user, });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error", });
    }
};

const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { name, email } = req.body;
        const user = await User.findById(req.userId);

        if (!user) {
            res.status(404).json({ success: false, message: "User not found", });
            return;
        }

        if (name) {
            user.name = name;
        }

        if (email) {
            user.email = email;
        }

        await user.save();
        res.status(200).json({ success: true, message: "Profile updated successfully", data: user, });
    } catch (error) {
        console.error(error);

        res.status(500).json({ success: false, message: "Server Error", });
    }
};

const deleteProfile = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const user = await User.findByIdAndDelete(req.userId);

        if (!user) {
            res.status(404).json({ success: false, message: "User not found", });
            return;
        }

        res.status(200).json({ success: true, message: "Account deleted successfully", });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error", });
    }
};

export { registerUser, loginUser, updateProfile, deleteProfile };