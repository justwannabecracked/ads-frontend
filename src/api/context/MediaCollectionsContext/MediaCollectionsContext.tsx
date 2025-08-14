"use client";
import {
  createContext,
  ReactNode,
  useContext,
  useState,
  useMemo,
  useCallback,
} from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { ICollections } from "../../types";

export type MediaCollectionsContextType = {
  loading: boolean;
  error: string | null;
  getCollections: () => Promise<ICollections[] | undefined>;
  getMedia: (filters: Record<string, string | number>) => Promise<any[]>;
  getMediaById: (id: string) => Promise<any>;
  getAssets: (id: string) => Promise<any>;
  deleteCollection: (id: string) => Promise<any>;
  createCollection: (name: string) => Promise<ICollections | undefined>;
  editCollection: (
    id: string,
    name: string
  ) => Promise<ICollections | undefined>;
  getCollection: (filters: {
    collectionRef?: string;
    collectionRefOperator?: string;
  }) => Promise<ICollections[] | undefined>;

  addToCollections: (collectionId: string, mediaIds: string[]) => Promise<any>;
  removeFromCollections: (
    collectionId: string,
    mediaIds: string[]
  ) => Promise<any>;

  getMediaNotInCollection: (
    filters: Record<string, string | number>
  ) => Promise<any[]>;

  moveToCollection: (
    mediaIds: string[],
    fromCollectionId: string | number,
    toCollectionId: string | number
  ) => Promise<any>;
};

interface IProps {
  children: ReactNode;
}

const MediaCollectionsContext = createContext<
  MediaCollectionsContextType | undefined
>(undefined);

axios.defaults.baseURL = process.env.NEXT_PUBLIC_BACKEND_URL;

const MediaCollectionsContextProvider = ({ children }: IProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const createCollection = async (
    name: string
  ): Promise<ICollections | undefined> => {
    setLoading(true);
    setError(null);
    try {
      const secret_key = sessionStorage.getItem("secret_key");
      const public_key = sessionStorage.getItem("public_key");

      if (!secret_key || !public_key) {
        throw new Error("Please select a company to view users");
      }

      const res = await axios.post(
        `/api/v1/mediaCollections`,
        {
          name: name,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
            "secret-key": secret_key,
            "public-key": public_key,
          },
        }
      );

      setLoading(false);
      return res.data.data;
    } catch (err: any) {
      setError(err.response?.data?.message || "");
    }
  };

  const getCollections = async (): Promise<ICollections[] | undefined> => {
    setLoading(true);
    setError(null);
    try {
      const secret_key = sessionStorage.getItem("secret_key");
      const public_key = sessionStorage.getItem("public_key");
      if (!secret_key || !public_key) {
        setError("Please select a company to view users");
        setLoading(false);
        return;
      }

      const res = await axios.get("/api/v1/mediaCollections", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          "secret-key": secret_key,
          "public-key": public_key,
        },
      });

      return res.data.data.data;
    } catch (err: any) {
      setError(err.response?.data?.message || "");
    } finally {
      setLoading(false);
    }
  };

  const getMedia = async (filters: {
    displayName?: string;
    displayNameOperator?: string;
    page?: number;
    size?: number;
    startDate?: string;
    endDate?: string;
    tag?: string;
    tagOperator?: string;
    sku?: string;
    skuOperator?: string;
    mimeType?: string;
    dimension?: string;
    approvalStatus?: string;
  }) => {
    setLoading(true);
    setError(null);

    try {
      const secret_key = sessionStorage.getItem("secret_key");
      const public_key = sessionStorage.getItem("public_key");

      if (!secret_key || !public_key) {
        setError("Please select a company to view media");
        setLoading(false);
        return [];
      }

      const query = new URLSearchParams(filters as any).toString();

      const { data } = await axios.get(`/api/v1/medias?${query}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          "secret-key": secret_key,
          "public-key": public_key,
        },
      });

      return data?.data?.docs || [];
    } catch (err: any) {
      console.log("API error:", err);
      setError(err.response?.data?.message || "Something went wrong");
      return [];
    } finally {
      setLoading(false);
    }
  };

  const getMediaById = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const secret_key = sessionStorage.getItem("secret_key");
      const public_key = sessionStorage.getItem("public_key");
      if (!secret_key || !public_key) {
        setError("Please select a company to view media");
        setLoading(false);
        return;
      }
      const { data } = await axios.get(`/api/v1/medias/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,

          "secret-key": secret_key,
          "public-key": public_key,
        },
      });

      return data.data;
    } catch (err: any) {
      setError(err.response?.data?.message || "");
    } finally {
      setLoading(false);
    }
  };

  const getAssets = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const secret_key = sessionStorage.getItem("secret_key");
      const public_key = sessionStorage.getItem("public_key");
      if (!secret_key || !public_key) {
        setError("Please select a company to view media");
        setLoading(false);
        return;
      }
      const { data } = await axios.get(`/api/v1/medias/${id}/assets`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          "secret-key": secret_key,
          "public-key": public_key,
        },
      });

      // console.log("Media data:", data.data);

      return data.data;
    } catch (err: any) {
      setError(err.response?.data?.message || "");
    } finally {
      setLoading(false);
    }
  };

  const deleteCollection = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const secret_key = sessionStorage.getItem("secret_key");
      const public_key = sessionStorage.getItem("public_key");
      if (!secret_key || !public_key) {
        setError("Please select a company to view media");
        setLoading(false);
        return;
      }
      const { data } = await axios.delete(`/api/v1/mediaCollections/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          "secret-key": secret_key,
          "public-key": public_key,
        },
      });
      toast.success("Collection deleted successfully");
      return data.data;
    } catch (err: any) {
      setError(err.response?.data?.message || "");
    } finally {
      setLoading(false);
    }
  };

  const editCollection = async (
    id: string,
    name: string
  ): Promise<ICollections | undefined> => {
    setLoading(true);
    setError(null);

    try {
      const secret_key = sessionStorage.getItem("secret_key");
      const public_key = sessionStorage.getItem("public_key");

      if (!secret_key || !public_key) {
        throw new Error("Please select a company to edit collections");
      }

      const res = await axios.put(
        `/api/v1/mediaCollections/${id}`,
        { name },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
            "secret-key": secret_key,
            "public-key": public_key,
          },
        }
      );

      toast.success("Collection renamed successfully");
      return res.data.data;
    } catch (err: any) {
      console.log("Edit failed:", err);
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const getCollection = useCallback(
    async ({
      collectionRef,
      collectionRefOperator,
    }: {
      collectionRef?: string;
      collectionRefOperator?: string;
    }): Promise<ICollections[] | undefined> => {
      setLoading(true);
      setError(null);

      try {
        const secret_key = sessionStorage.getItem("secret_key");
        const public_key = sessionStorage.getItem("public_key");

        if (!secret_key || !public_key) {
          setError("Please select a company to view collections");
          return;
        }

        const params = new URLSearchParams();
        if (collectionRef) params.append("collectionRef", collectionRef);
        if (collectionRefOperator)
          params.append("collectionRefOperator", collectionRefOperator);

        const res = await axios.get(`/api/v1/medias?${params.toString()}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
            "secret-key": secret_key,
            "public-key": public_key,
          },
        });

        return res.data.data.docs;
      } catch (err: any) {
        setError(err.response?.data?.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    },
    []
  ); 

  const removeFromCollections = async (
    collectionId: string,
    mediaIds: string[]
  ): Promise<any> => {
    setLoading(true);
    setError(null);

    try {
      const secret_key = sessionStorage.getItem("secret_key");
      const public_key = sessionStorage.getItem("public_key");

      if (!secret_key || !public_key) {
        setError("Please select a company to add media to a collection");
        return;
      }

      const res = await axios.post(
        `/api/v1/mediaCollections/${collectionId}/remove`,
        { mediaIds },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
            "secret-key": secret_key,
            "public-key": public_key,
          },
        }
      );

      toast.success("Assets removed from collection successfully");
      return res.data.data;
    } catch (err: any) {
      console.log("Failed to add to collection:", err);
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const addToCollections = async (
    collectionId: string,
    mediaIds: string[]
  ): Promise<any> => {
    setLoading(true);
    setError(null);

    try {
      const secret_key = sessionStorage.getItem("secret_key");
      const public_key = sessionStorage.getItem("public_key");

      if (!secret_key || !public_key) {
        setError("Please select a company to add media to a collection");
        return;
      }

      const res = await axios.post(
        `/api/v1/mediaCollections/${collectionId}/add`,
        { mediaIds },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
            "secret-key": secret_key,
            "public-key": public_key,
          },
        }
      );

      toast.success("Assets added to collection successfully");
      return res.data.data;
    } catch (err: any) {
      console.log("Failed to add to collection:", err);
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const moveToCollection = async (
    mediaIds: string[],
    fromCollectionId: string | number,
    toCollectionId: string | number
  ): Promise<any> => {
    setLoading(true);
    setError(null);

    try {
      const secret_key = sessionStorage.getItem("secret_key");
      const public_key = sessionStorage.getItem("public_key");

      if (!secret_key || !public_key) {
        setError("Please select a company to move media between collections");
        return;
      }

      const res = await axios.post(
        `/api/v1/mediaCollections/move`,
        {
          mediaIds,
          fromCollectionId,
          toCollectionId,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
            "secret-key": secret_key,
            "public-key": public_key,
          },
        }
      );

      toast.success("Assets moved to new collection successfully");
      return res.data.data;
    } catch (err: any) {
      console.log("Failed to move media:", err);
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const getMediaNotInCollection = async (filters: {
    displayName?: string;
    displayNameOperator?: string;
    page?: number;
    size?: number;
    startDate?: string;
    endDate?: string;
    tag?: string;
    tagOperator?: string;
    sku?: string;
    skuOperator?: string;
    mimeType?: string;
    dimension?: string;
    approvalStatus?: string;
  }) => {
    setLoading(true);
    setError(null);

    try {
      const secret_key = sessionStorage.getItem("secret_key");
      const public_key = sessionStorage.getItem("public_key");

      if (!secret_key || !public_key) {
        setError("Please select a company to view media");
        setLoading(false);
        return [];
      }

      const query = new URLSearchParams(filters as any).toString();

      const { data } = await axios.get(
        `/api/v1/medias?collectionRef=false&collectionRefOperator=EXT${query}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
            "secret-key": secret_key,
            "public-key": public_key,
          },
        }
      );

      return data?.data?.docs || [];
    } catch (err: any) {
      console.log("API error:", err);
      setError(err.response?.data?.message || "Something went wrong");
      return [];
    } finally {
      setLoading(false);
    }
  };

  const contextValue = useMemo(
    () => ({
      loading,
      error,
      createCollection,
      getCollections,
      getMedia,
      getMediaById,
      getAssets,
      deleteCollection,
      getMediaNotInCollection,
      editCollection,
      getCollection,
      addToCollections,
      removeFromCollections,
      moveToCollection,
    }),
    [
      loading,
      error,
      createCollection,
      getCollections,
      getMedia,
      getMediaById,
      getAssets,
      deleteCollection,
      getMediaNotInCollection,
      editCollection,
      getCollection,
      addToCollections,
      removeFromCollections,
      moveToCollection,
    ]
  );

  return (
    <MediaCollectionsContext.Provider value={contextValue}>
      {children}
    </MediaCollectionsContext.Provider>
  );
};

export const useMediaCollectionsState = () => {
  const state = useContext(MediaCollectionsContext);
  if (!state) {
    throw new Error("MediaCollectionsContext not found");
  }
  return state;
};

export default MediaCollectionsContextProvider;
