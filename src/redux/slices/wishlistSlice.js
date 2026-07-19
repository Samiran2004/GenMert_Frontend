import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/axios";

const initialState = {
  items: [],
  status: "pending",
  error: null,
};

// ===== FETCH WISHLIST FROM SERVER =====
export const fetchWishlist = createAsyncThunk(
  "wishlist/fetchWishlist",
  async (_, { rejectWithValue }) => {
    try {
      console.log("💛 [REDUX] fetchWishlist: Starting...");
      const res = await api.get("/wishlist");

      console.log("✅ [REDUX] fetchWishlist: Response received", {
        itemCount: res.data?.length || 0,
        items: res.data,
      });

      return res.data || [];
    } catch (err) {
      console.error("❌ [REDUX] fetchWishlist: Error", {
        error: err.message,
        response: err.response?.data,
      });
      return rejectWithValue(
        err.response?.data?.message || err.response?.data || err.message
      );
    }
  }
);

// ===== ADD TO WISHLIST =====
export const addToWishlistAsync = createAsyncThunk(
  "wishlist/addToWishlist",
  async (productId, { rejectWithValue }) => {
    try {
      console.log("❤️ [REDUX] addToWishlistAsync: Adding product", {
        productId,
      });

      const res = await api.post(`/wishlist/add/${productId}`);

      console.log("✅ [REDUX] addToWishlistAsync: Response received", {
        itemCount: res.data?.length || 0,
        items: res.data,
      });

      return res.data || [];
    } catch (err) {
      console.error("❌ [REDUX] addToWishlistAsync: Error", {
        error: err.message,
        response: err.response?.data,
        status: err.response?.status,
      });
      return rejectWithValue(
        err.response?.data?.message || err.response?.data || err.message
      );
    }
  }
);

// ===== REMOVE FROM WISHLIST =====
export const removeFromWishlistAsync = createAsyncThunk(
  "wishlist/removeFromWishlist",
  async (productId, { rejectWithValue }) => {
    try {
      console.log("💔 [REDUX] removeFromWishlistAsync: Removing product", {
        productId,
      });

      const res = await api.delete(`/wishlist/remove/${productId}`);

      console.log("✅ [REDUX] removeFromWishlistAsync: Response received", {
        itemCount: res.data?.length || 0,
        items: res.data,
      });

      return res.data || [];
    } catch (err) {
      console.error("❌ [REDUX] removeFromWishlistAsync: Error", {
        error: err.message,
        response: err.response?.data,
      });
      return rejectWithValue(
        err.response?.data?.message || err.response?.data || err.message
      );
    }
  }
);

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    clearWishlist(state) {
      console.log("🧹 [REDUX] clearWishlist: Clearing all items");
      state.items = [];
      state.status = "pending";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.pending, (state) => {
        console.log("⏳ [REDUX] fetchWishlist.pending");
        state.status = "loading";
      })
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        console.log("✅ [REDUX] fetchWishlist.fulfilled", {
          itemCount: action.payload?.length || 0,
        });
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchWishlist.rejected, (state, action) => {
        console.error("❌ [REDUX] fetchWishlist.rejected", {
          error: action.payload,
        });
        state.status = "failed";
        state.error = action.payload;
      })

      .addCase(addToWishlistAsync.pending, (state) => {
        console.log("⏳ [REDUX] addToWishlistAsync.pending");
      })
      .addCase(addToWishlistAsync.fulfilled, (state, action) => {
        console.log("✅ [REDUX] addToWishlistAsync.fulfilled");
        state.items = action.payload;
      })
      .addCase(addToWishlistAsync.rejected, (state, action) => {
        console.error("❌ [REDUX] addToWishlistAsync.rejected", {
          error: action.payload,
        });
        state.error = action.payload;
      })

      .addCase(removeFromWishlistAsync.pending, (state) => {
        console.log("⏳ [REDUX] removeFromWishlistAsync.pending");
      })
      .addCase(removeFromWishlistAsync.fulfilled, (state, action) => {
        console.log("✅ [REDUX] removeFromWishlistAsync.fulfilled");
        state.items = action.payload;
      })
      .addCase(removeFromWishlistAsync.rejected, (state, action) => {
        console.error("❌ [REDUX] removeFromWishlistAsync.rejected", {
          error: action.payload,
        });
        state.error = action.payload;
      });
  },
});

export const { clearWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
