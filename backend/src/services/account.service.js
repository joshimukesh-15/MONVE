import { AppError } from '../utils/errors.js';
import { generateId } from '../utils/crypto.js';

export function createAccountService({ store }) {
  return {
    getWishlist(user) {
      return store.getWishlist(user.id);
    },

    toggleWishlist(user, productId) {
      const product = store.findProductById(productId);
      if (!product) {
        throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product not found.');
      }
      return store.toggleWishlist(user.id, productId);
    },

    listAddresses(user) {
      return store.listAddressesByUser(user.id);
    },

    createAddress(user, body) {
      const fullName = String(body.fullName || '').trim();
      const address = String(body.address || '').trim();
      const postalCode = String(body.postalCode || '').trim();
      if (fullName.length < 2 || address.length < 6 || postalCode.length < 3) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Provide full name, street address, and postal code.');
      }

      const existing = store.listAddressesByUser(user.id);
      return store.insertAddress({
        id: generateId('addr'),
        userId: user.id,
        label: String(body.label || 'Home').trim(),
        fullName,
        phone: String(body.phone || '').trim(),
        email: String(body.email || user.email).trim(),
        address,
        city: String(body.city || '').trim(),
        state: String(body.state || '').trim(),
        postalCode,
        isDefault: Boolean(body.isDefault) || existing.length === 0,
        createdAt: new Date().toISOString(),
      });
    },

    setDefaultAddress(user, addressId) {
      const updated = store.setDefaultAddress(user.id, addressId);
      if (!updated) {
        throw new AppError(404, 'ADDRESS_NOT_FOUND', 'Address not found.');
      }
      return updated;
    },

    deleteAddress(user, addressId) {
      const deleted = store.deleteAddress(user.id, addressId);
      if (!deleted) {
        throw new AppError(404, 'ADDRESS_NOT_FOUND', 'Address not found.');
      }
      return { ok: true };
    },
  };
}
