import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    items: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
        },
        name: {
          type: String,
          required: true,
        },
        price: {
          type: Number,
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
        },
        image: {
          type: String,
        },
      },
    ],

    totalAmount: {
      type: Number,
      required: true,
    },

    paymentMethod: {
      type: String,
      default: "Khalti",
    },

    paymentStatus: {
      type: String,
      default: "Paid",
    },

    pidx: {
      type: String,
      required: true,
      unique: true,
    },
    purchaseOrderId: {
  type: String,
  default: null,
},
  },
  { timestamps: true }
);

export const Order = mongoose.model("Order", orderSchema);