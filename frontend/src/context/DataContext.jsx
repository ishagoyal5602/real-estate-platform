import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { propertyApi, favoriteApi, bookingApi, inquiryApi } from '../services/api';
import { useAuth } from './AuthContext';

const DataContext = createContext(undefined);

export const DataProvider = ({ children }) => {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const [properties, setProperties] = useState([]);
  const [cities, setCities] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [allBookings, setAllBookings] = useState([]);
  const [myListings, setMyListings] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadProperties = useCallback(async (params = {}) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await propertyApi.getAll({ limit: 100, ...params });
      setProperties(res.data || []);
      if (res.cities) setCities(res.cities);
      return res;
    } catch (err) {
      setError(err.message);
      return { data: [] };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadUserScopedData = useCallback(async () => {
    if (!isAuthenticated) {
      setFavorites([]);
      setBookings([]);
      setAllBookings([]);
      setMyListings([]);
      return;
    }

    const requests = [
      favoriteApi.getAll(),
      bookingApi.getMy(),
      propertyApi.getMyListings(),
    ];
    if (isAdmin) {
      requests.push(bookingApi.getAll());
    }

    const results = await Promise.allSettled(requests);
    const [favResult, myBookingsResult, myPropsResult, adminBookingsResult] = results;

    if (favResult.status === 'fulfilled') {
      setFavorites(favResult.value?.favoriteIds || []);
    }
    if (myBookingsResult.status === 'fulfilled') {
      setBookings(myBookingsResult.value?.data || []);
    }
    if (myPropsResult.status === 'fulfilled') {
      setMyListings(myPropsResult.value?.data || []);
    }
    if (isAdmin && adminBookingsResult?.status === 'fulfilled') {
      setAllBookings(adminBookingsResult.value?.data || []);
    }
  }, [isAuthenticated, isAdmin]);

  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  useEffect(() => {
    loadUserScopedData();
  }, [loadUserScopedData, user?.id]);

  const fetchPropertyById = async (id) => {
    const res = await propertyApi.getById(id);
    return res.data;
  };

  const addBooking = async (propertyId, date, time, phone = '', notes = '') => {
    if (!user) throw new Error('Please sign in to schedule a site visit.');
    const res = await bookingApi.create({ propertyId, date, time, phone, notes });
    setBookings((prev) => [res.data, ...prev]);
    if (isAdmin) {
      setAllBookings((prev) => [res.data, ...prev]);
    }
    return res.data;
  };

  const cancelBooking = async (id) => {
    const res = await bookingApi.updateStatus(id, 'CANCELLED');
    setBookings((prev) => prev.map((b) => (b.id === id ? res.data : b)));
    setAllBookings((prev) => prev.map((b) => (b.id === id ? res.data : b)));
    return res.data;
  };

  const updateBookingStatus = async (id, status) => {
    const res = await bookingApi.updateStatus(id, status);
    setBookings((prev) => prev.map((b) => (b.id === id ? res.data : b)));
    setAllBookings((prev) => prev.map((b) => (b.id === id ? res.data : b)));
    return res.data;
  };

  const toggleFavorite = async (propertyId) => {
    if (!user) {
      throw new Error('AUTH_REQUIRED');
    }
    const res = await favoriteApi.toggle(propertyId);
    setFavorites(res.favoriteIds || []);
    return res;
  };

  const addProperty = async (propertyPayload) => {
    const res = await propertyApi.create(propertyPayload);
    setProperties((prev) => [res.data, ...prev]);
    setMyListings((prev) => [res.data, ...prev]);
    if (res.data?.location && !cities.includes(res.data.location)) {
      setCities((prev) => [...prev, res.data.location].sort());
    }
    return res.data;
  };

  const updateProperty = async (id, propertyPayload) => {
    const res = await propertyApi.update(id, propertyPayload);
    setProperties((prev) => prev.map((p) => (p.id === id ? res.data : p)));
    setMyListings((prev) => prev.map((p) => (p.id === id ? res.data : p)));
    return res.data;
  };

  const deleteProperty = async (id) => {
    await propertyApi.remove(id);
    setProperties((prev) => prev.filter((p) => p.id !== id));
    setMyListings((prev) => prev.filter((p) => p.id !== id));
    setFavorites((prev) => prev.filter((fid) => fid !== id));
    setBookings((prev) => prev.filter((b) => (b.propertyId || b.property?.id) !== id));
    setAllBookings((prev) => prev.filter((b) => (b.propertyId || b.property?.id) !== id));
  };

  const submitInquiry = async (payload) => {
    return inquiryApi.create(payload);
  };

  return (
    <DataContext.Provider
      value={{
        properties,
        cities,
        bookings,
        allBookings,
        myListings,
        favorites,
        isLoading,
        error,
        loadProperties,
        loadUserScopedData,
        fetchPropertyById,
        addBooking,
        cancelBooking,
        updateBookingStatus,
        toggleFavorite,
        addProperty,
        updateProperty,
        deleteProperty,
        submitInquiry,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within DataProvider');
  return context;
};
