import Property from '../models/Property.js';
import User from '../models/User.js';
import { isMemoryStoreActive, memFavorite } from '../utils/memoryStore.js';

export const getFavorites = async (req, res, next) => {
  try {
    if (isMemoryStoreActive()) {
      const { favoriteProperties, favoriteIds } = memFavorite.getAll(req.user._id);
      return res.json({
        success: true,
        data: favoriteProperties,
        favoriteIds,
      });
    }

    const user = await User.findById(req.user._id).populate('favorites');
    const favoriteProperties = (user?.favorites || []).filter(Boolean);
    const favoriteIds = favoriteProperties.map((p) => p._id.toString());

    res.json({
      success: true,
      data: favoriteProperties,
      favoriteIds,
    });
  } catch (error) {
    next(error);
  }
};

export const toggleFavorite = async (req, res, next) => {
  try {
    const { propertyId } = req.params;

    if (isMemoryStoreActive()) {
      const result = memFavorite.toggle(req.user._id, propertyId);
      if (result.notFound) {
        return res.status(404).json({
          success: false,
          message: 'Property not found.',
        });
      }
      return res.json({
        success: true,
        action: result.action,
        favoriteIds: result.favoriteIds,
      });
    }

    const property = await Property.findById(propertyId);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found.',
      });
    }

    const user = await User.findById(req.user._id);
    const existsIndex = user.favorites.findIndex((id) => id.toString() === propertyId);

    let action;
    if (existsIndex >= 0) {
      user.favorites.splice(existsIndex, 1);
      action = 'removed';
    } else {
      user.favorites.push(property._id);
      action = 'added';
    }

    await user.save();

    res.json({
      success: true,
      action,
      favoriteIds: user.favorites.map((id) => id.toString()),
    });
  } catch (error) {
    next(error);
  }
};
