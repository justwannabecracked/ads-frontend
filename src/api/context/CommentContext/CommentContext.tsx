"use client";
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  IMediaComment,
  IMediaCommentResponse,
  ICollaborate,
} from "../../types";

export type CommentContextType = {
  comment: IMediaComment[] | null;
  collaborate: ICollaborate[] | null;
  commentRespomse: IMediaCommentResponse | null;
  loading: boolean;
  error: string | null;
  getAllComments: (id: string) => Promise<void>;
  getCommentsById: (id: string, messageId: string) => Promise<any>;
  getAllUsers: () => Promise<any[]>;
  createComment: (data: {
    cmsId: string;
    xPosition: string;
    yPosition: string;
    message: string;
    vidTime?: string;
  }) => Promise<void>;
  deleteCommentsById: (id: string, messageId: string) => Promise<any>;
  renameComment: (
    data: { cmsId: string; name: string },
    onSuccess?: () => void
  ) => Promise<void>;
  updateTags: (data: {
    cmsId: string;
    addTags?: string[];
    removeTags?: string[];
  }) => Promise<void>;
  shareFile: (data: {
    cmsId: string;
    emails: string[];
    userIds: number[];
  }) => Promise<void>;

  createMetadata: (data: {
    cmsId: string;
    fieldType: string;
    fieldName: string;
    fieldId: number;
    fieldValue: string[];
  }) => Promise<void>;

  getSystemMetadata: () => Promise<any[]>;
  deleteMetadata: (id: string) => Promise<any>;
  getMediaVersions: (id: string) => Promise<any[]>;
  restoreMediaVersion: (mediaId: string, versionId: string) => Promise<any>;
};

interface IProps {
  children: ReactNode;
}

const CommentContext = createContext<CommentContextType | undefined>(undefined);

export const useCommentState = () => {
  const state = useContext(CommentContext);
  if (!state) {
    throw new Error("CommentContext not found");
  }
  return state;
};

axios.defaults.baseURL = process.env.NEXT_PUBLIC_BACKEND_URL;

const CommentContextProvider = ({ children }: IProps) => {
  const [comment, setComment] = useState<IMediaComment[] | null>(null);
  const [collaborate, setCollaborate] = useState<ICollaborate[] | null>(null);
  const [commentRespomse, setCommentResponse] =
    useState<IMediaCommentResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const getAllComments = async (id: string) => {
    setLoading(true);
    setError(null);
    const secret_key = sessionStorage.getItem("secret_key");
    const public_key = sessionStorage.getItem("public_key");

    if (!secret_key || !public_key) {
      setError("Please select a company to view comments.");
      setLoading(false);
      return [];
    }

    try {
      const res = await axios.get(`/api/v1/mediaComments/${id}/messages`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          "secret-key": secret_key,
          "public-key": public_key,
        },
      });

      return res.data?.data;
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to fetch comments.");
      toast.error(err.response?.data?.message || "Failed to fetch comments.");
    } finally {
      setLoading(false);
    }
  };

  const getCommentsById = async (id: string, messageId: string) => {
    setLoading(true);
    setError(null);
    const secret_key = sessionStorage.getItem("secret_key");
    const public_key = sessionStorage.getItem("public_key");

    if (!secret_key || !public_key) {
      setError("Please select a company to view comments.");
      setLoading(false);
      return;
    }

    try {
      const res = await axios.get(
        `/api/v1/mediaComments/${id}/messages/${messageId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
            "secret-key": secret_key,
            "public-key": public_key,
          },
        }
      );

      return res.data?.data;
      console.log(res.data?.data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to fetch comment.");
      toast.error(err.response?.data?.message || "Failed to fetch comment.");
    } finally {
      setLoading(false);
    }
  };

  const createComment = async (data: {
    cmsId: string;
    xPosition: string;
    yPosition: string;
    message: string;
    vidTime?: string;
  }) => {
    setLoading(true);
    setError(null);
    const secret_key = sessionStorage.getItem("secret_key");
    const public_key = sessionStorage.getItem("public_key");

    if (!secret_key || !public_key) {
      setError("Please select a company to submit comment.");
      setLoading(false);
      return;
    }

    try {
      await axios.post("/api/v1/mediaComments", data, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          "secret-key": secret_key,
          "public-key": public_key,
        },
      });
      toast.success("Comment created");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to submit comment.");
      toast.error(err.response?.data?.message || "Failed to submit comment.");
    } finally {
      setLoading(false);
    }
  };

  const getAllUsers = async (): Promise<any[]> => {
    setLoading(true);
    setError(null);

    const secret_key = sessionStorage.getItem("secret_key");
    const public_key = sessionStorage.getItem("public_key");

    if (!secret_key || !public_key) {
      setError("Please select a company to view comments.");
      setLoading(false);
      return [];
    }

    try {
      const res = await axios.get("/api/v1/userCompanyRoles/company-users", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          "secret-key": secret_key,
          "public-key": public_key,
        },
      });

      return res.data?.data?.data || [];
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to fetch comment.");
      toast.error(err.response?.data?.message || "Failed to fetch comment.");
      return [];
    } finally {
      setLoading(false);
    }
  };

  const renameComment = async (
    data: { cmsId: string; name: string },
    onSuccess?: () => void
  ) => {
    setLoading(true);
    setError(null);
    const secret_key = sessionStorage.getItem("secret_key");
    const public_key = sessionStorage.getItem("public_key");

    if (!secret_key || !public_key) {
      setError("Please select a company to rename comment.");
      setLoading(false);
      return;
    }

    try {
      const res = await axios.post(`/api/v1/medias/rename`, data, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          "secret-key": secret_key,
          "public-key": public_key,
        },
      });
      toast.success("File renamed successfully");
      onSuccess?.();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to rename comment.");
      toast.error(err.response?.data?.message || "Failed to rename comment.");
    } finally {
      setLoading(false);
    }
  };

  const deleteCommentsById = async (id: string, messageId: string) => {
    setLoading(true);
    setError(null);
    const secret_key = sessionStorage.getItem("secret_key");
    const public_key = sessionStorage.getItem("public_key");

    if (!secret_key || !public_key) {
      setError("Please select a company to view comments.");
      setLoading(false);
      return;
    }

    try {
      const res = await axios.delete(
        `/api/v1/mediaComments/${id}/messages/${messageId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
            "secret-key": secret_key,
            "public-key": public_key,
          },
        }
      );
      toast.success("Comment deleted successfully");

      return res.data?.data;
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to delete comment.");
      toast.error(err.response?.data?.message || "Failed to delete comment.");
    } finally {
      setLoading(false);
    }
  };

  const shareFile = async (data: {
    cmsId: string;
    emails: string[];
    userIds: number[];
  }) => {
    setLoading(true);
    setError(null);
    const secret_key = sessionStorage.getItem("secret_key");
    const public_key = sessionStorage.getItem("public_key");

    if (!secret_key || !public_key) {
      setError("Please select a company to share the file.");
      setLoading(false);
      return;
    }

    const { emails, userIds } = data;

    if (emails.length === 0 && userIds.length === 0) {
      setError("Please provide either emails or user IDs to share the file.");
      setLoading(false);
      return;
    }

    try {
      const payload = {
        cmsId: data.cmsId,
        emails: emails.length > 0 ? emails : undefined,
        userIds: userIds.length > 0 ? userIds : undefined,
      };

      const res = await axios.post("/api/v1/mediaShares", payload, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          "secret-key": secret_key,
          "public-key": public_key,
        },
      });

      toast.success("File shared successfully.");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to share file.");
      toast.error(err.response?.data?.message || "Failed to share file.");
    } finally {
      setLoading(false);
    }
  };

  const updateTags = async (data: {
    cmsId: string;
    addTags?: string[];
    removeTags?: string[];
  }) => {
    setLoading(true);
    setError(null);

    const secret_key = sessionStorage.getItem("secret_key");
    const public_key = sessionStorage.getItem("public_key");

    if (!secret_key || !public_key) {
      setError("Please select a company to update tags.");
      setLoading(false);
      return;
    }

    try {
      await axios.post("/api/v1/mediaCustomMetas/tags", data, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          "secret-key": secret_key,
          "public-key": public_key,
        },
      });

      toast.success("Tags updated successfully.");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to update tags.");
      toast.error(err.response?.data?.message || "Failed to update tags.");
    } finally {
      setLoading(false);
    }
  };

  const getSystemMetadata = async (): Promise<any[]> => {
    setLoading(true);
    setError(null);

    const secret_key = sessionStorage.getItem("secret_key");
    const public_key = sessionStorage.getItem("public_key");

    if (!secret_key || !public_key) {
      setError("Please select a company to view comments.");
      setLoading(false);
      return [];
    }

    try {
      const res = await axios.get("/api/v1/mediaSystemMetas", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          "secret-key": secret_key,
          "public-key": public_key,
        },
      });

      return res.data?.data || [];
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to fetch comment.");
      toast.error(err.response?.data?.message || "Failed to fetch comment.");
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createMetadata = async (data: {
    cmsId: string;
    fieldType: "text" | "multiple" | string;
    fieldName: string;
    fieldId: number;
    fieldValue: string[];
  }) => {
    setLoading(true);
    setError(null);

    const secret_key = sessionStorage.getItem("secret_key");
    const public_key = sessionStorage.getItem("public_key");

    if (!secret_key || !public_key) {
      setError("Please select a company to create metadata.");
      setLoading(false);
      return;
    }

    try {
      await axios.post("/api/v1/mediaCustomMetas", data, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          "secret-key": secret_key,
          "public-key": public_key,
        },
      });

      toast.success("Metadata created successfully.");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to create metadata.");
      toast.error(err.response?.data?.message || "Failed to create metadata.");
    } finally {
      setLoading(false);
    }
  };

  const getMediaVersions = async (id: string): Promise<any[]> => {
    setLoading(true);
    setError(null);

    const secret_key = sessionStorage.getItem("secret_key");
    const public_key = sessionStorage.getItem("public_key");

    if (!secret_key || !public_key) {
      setError("Please select a company to view versions.");
      setLoading(false);
      return [];
    }

    try {
      const res = await axios.get(`/api/v1/mediaVersionControls/medias/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          "secret-key": secret_key,
          "public-key": public_key,
        },
      });

      return res.data.data;
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Failed to fetch media versions."
      );
      toast.error(
        err.response?.data?.message || "Failed to fetch media versions."
      );
      return [];
    } finally {
      setLoading(false);
    }
  };

  const restoreMediaVersion = async (
    mediaId: string,
    versionId: string
  ): Promise<any> => {
    setLoading(true);
    setError(null);

    const secret_key = sessionStorage.getItem("secret_key");
    const public_key = sessionStorage.getItem("public_key");

    if (!secret_key || !public_key) {
      setError("Please select a company to restore media versions.");
      setLoading(false);
      return;
    }

    try {
      const res = await axios.get(
        `/api/v1/mediaVersionControls/medias/${mediaId}/versions/${versionId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
            "secret-key": secret_key,
            "public-key": public_key,
          },
        }
      );

      toast.success("Media version restored successfully.");
      return res.data.data;
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Failed to restore media version."
      );
      toast.error(
        err.response?.data?.message || "Failed to restore media version."
      );
      return null;
    } finally {
      setLoading(false);
    }
  };

  const deleteMetadata = async (id: string) => {
    setLoading(true);
    setError(null);
    const secret_key = sessionStorage.getItem("secret_key");
    const public_key = sessionStorage.getItem("public_key");

    if (!secret_key || !public_key) {
      setError("Please select a company to view comments.");
      setLoading(false);
      return;
    }

    try {
      const res = await axios.delete(`/api/v1/mediaCustomMetas/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          "secret-key": secret_key,
          "public-key": public_key,
        },
      });

      return res.data?.data;
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to delete comment.");
      toast.error(err.response?.data?.message || "Failed to delete comment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <CommentContext.Provider
      value={{
        comment,
        collaborate,
        commentRespomse,
        loading,
        error,
        getMediaVersions,
        getSystemMetadata,
        getAllComments,
        getCommentsById,
        createComment,
        getAllUsers,
        deleteCommentsById,
        renameComment,
        shareFile,
        updateTags,
        createMetadata,
        restoreMediaVersion,
        deleteMetadata,
      }}
    >
      {children}
    </CommentContext.Provider>
  );
};

export default CommentContextProvider;
