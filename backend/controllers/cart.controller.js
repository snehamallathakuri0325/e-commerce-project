
import { Cart } from '../models/cart.model.js';

export const addToCart = async (req, res) => {
    try {
        if (!req.body) {
            return res.status(400).json({
                success: false,
                message: 'Request body is missing'
            });
        }

        const userId = req.user._id;
        const { productId, quantity = 1, price, name, image } = req.body;

        if (!productId || !name || price === undefined || price === null) {
            return res.status(400).json({
                success: false,
                message: 'Product ID, name and price are required'
            });
        }

        if (!Number.isFinite(Number(price)) || Number(price) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Price must be a positive number'
            });
        }

        if (!Number.isInteger(Number(quantity)) || Number(quantity) < 1) {
            return res.status(400).json({
                success: false,
                message: 'Quantity must be a positive integer'
            });
        }

        let cart = await Cart.findOne({ userId });

        if (!cart) {
            cart = new Cart({ userId, items: [] });
        }

        await cart.addItem(
            productId,
            Number(quantity),
            Number(price),
            name,
            image
        );

        return res.status(200).json({
            success: true,
            message: 'Item added to cart successfully',
            cart: {
                items: cart.items,
                totalAmount: cart.totalAmount,
                totalItems: cart.totalItems
            }
        });

    } catch (error) {
        console.error('Add to cart error:', error);
        return res.status(500).json({
            success: false,
            message: 'Error adding item to cart',
            error: error.message
        });
    }
};

export const getCart = async (req, res) => {
    try {
        const userId = req.user._id;
        const cart = await Cart.findOne({ userId });

        if (!cart || cart.items.length === 0) {
            return res.status(200).json({
                success: true,
                message: 'Cart is empty',
                cart: {
                    items: [],
                    totalAmount: 0,
                    totalItems: 0
                }
            });
        }

        return res.status(200).json({
            success: true,
            cart
        });

    } catch (error) {
        console.error('Get cart error:', error);
        return res.status(500).json({
            success: false,
            message: 'Error fetching cart',
            error: error.message
        });
    }
};

export const removeFromCart = async (req, res) => {
    try {
        const userId = req.user._id;
        const { productId } = req.params;

        if (!productId) {
            return res.status(400).json({
                success: false,
                message: 'Product ID is required'
            });
        }

        const cart = await Cart.findOne({ userId });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'Cart not found'
            });
        }

        await cart.removeItem(productId);

        return res.status(200).json({
            success: true,
            message: 'Item removed from cart',
            cart: {
                items: cart.items,
                totalAmount: cart.totalAmount,
                totalItems: cart.totalItems
            }
        });

    } catch (error) {
        console.error('Remove from cart error:', error);
        return res.status(500).json({
            success: false,
            message: 'Error removing item from cart',
            error: error.message
        });
    }
};

export const clearCart = async (req, res) => {
    try {
        const userId = req.user._id;
        const cart = await Cart.findOne({ userId });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'Cart not found'
            });
        }

        await cart.clearCart();

        return res.status(200).json({
            success: true,
            message: 'Cart cleared successfully'
        });

    } catch (error) {
        console.error('Clear cart error:', error);
        return res.status(500).json({
            success: false,
            message: 'Error clearing cart',
            error: error.message
        });
    }
};

export const updateCart = async (req, res) => {
    try {
        const userId = req.user._id;
        const { productId, quantity } = req.body;

        if (
            !productId ||
            !Number.isInteger(Number(quantity)) ||
            Number(quantity) < 1
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID or quantity'
            });
        }

        const cart = await Cart.findOne({ userId });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'Cart not found'
            });
        }

        const item = cart.items.find(
            item => item.productId.toString() === productId
        );

        if (!item) {
            return res.status(404).json({
                success: false,
                message: 'Product not found in cart'
            });
        }

        item.quantity = Number(quantity);
        await cart.save();

        return res.status(200).json({
            success: true,
            message: 'Cart quantity updated',
            cart: {
                items: cart.items,
                totalAmount: cart.totalAmount,
                totalItems: cart.totalItems
            }
        });

    } catch (error) {
        console.error('Update cart error:', error);
        return res.status(500).json({
            success: false,
            message: 'Error updating cart',
            error: error.message
        });
    }
};
