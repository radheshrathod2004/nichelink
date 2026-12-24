import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const CommunityContext = createContext(null);

export const CommunityProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [communities, setCommunities] = useState([]);
  const [activeCommunity, setActiveCommunity] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchCommunities = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const { data } = await api.get('/communities', { params });
      setCommunities(data.communities || []);
      return data.communities || [];
    } catch {
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCommunities();
  }, [fetchCommunities, user?._id, isAuthenticated]);

  const joinCommunity = async (id) => {
    const { data } = await api.post(`/communities/${id}/join`);
    setCommunities((prev) =>
      prev.map((c) =>
        c._id === id ? { ...c, isMember: true, memberCount: data.memberCount } : c
      )
    );
    setActiveCommunity((prev) =>
      prev && prev._id === id
        ? { ...prev, isMember: true, memberCount: data.memberCount }
        : prev
    );
    return data;
  };

  const leaveCommunity = async (id) => {
    const { data } = await api.post(`/communities/${id}/leave`);
    setCommunities((prev) =>
      prev.map((c) =>
        c._id === id ? { ...c, isMember: false, memberCount: data.memberCount } : c
      )
    );
    setActiveCommunity((prev) =>
      prev && prev._id === id
        ? { ...prev, isMember: false, memberCount: data.memberCount }
        : prev
    );
    return data;
  };

  return (
    <CommunityContext.Provider
      value={{
        communities,
        activeCommunity,
        setActiveCommunity,
        loading,
        fetchCommunities,
        joinCommunity,
        leaveCommunity,
      }}
    >
      {children}
    </CommunityContext.Provider>
  );
};

export const useCommunities = () => {
  const ctx = useContext(CommunityContext);
  if (!ctx) throw new Error('useCommunities must be used inside CommunityProvider');
  return ctx;
};
