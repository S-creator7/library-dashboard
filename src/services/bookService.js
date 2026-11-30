import api from "./api";

/**
 * ➕ Add a new book
 * POST /v1/library/books
 * @param {Object} bookData - Book details (title, author, publisher, etc.)
 */
export const addBook = async (bookData) => {
    try {
        const response = await api.post("/v1/library/books", bookData);
        return response.data;
    } catch (error) {
        console.error("❌ Error adding book:", error);
        throw (
            error.response?.data || {
                message: "Failed to add book. Please check your input and try again.",
            }
        );
    }
};

/**
 * 📚 Get all books
 * GET /v1/library/books
 * @param {Object} filters - Optional query parameters (search, category, author, publisher, status, page, limit)
 * Example:
 * { search: 'math', author: 'John', page: 2, limit: 20 }
 */
export const getBooks = async (filters = {}) => {
    try {
        const rawLimit = Number(filters.limit) || 10;
        const params = {
            page: filters.page || 1,
            limit: Math.min(Math.max(rawLimit, 1), 100),
        };

        if (filters.search && filters.search.trim()) {
            params.search = filters.search.trim();
        }
        if (filters.category && filters.category.trim()) {
            params.category = filters.category.trim();
        }
        if (filters.author && filters.author.trim()) {
            params.author = filters.author.trim();
        }
        if (filters.publisher && filters.publisher.trim()) {
            params.publisher = filters.publisher.trim();
        }
        if (filters.status !== undefined && filters.status !== "") {
            params.status = filters.status;
        }

        const response = await api.get("/v1/library/books", {
            params
        });
        return response.data;
    } catch (error) {
        console.error("❌ Error fetching books:", error);
        throw (
            error.response?.data || {
                message: "Failed to fetch books. Please try again later.",
            }
        );
    }
};

export const getBookDetails = async (book_id) => {
    try{
        const response = await api.get(`/v1/library/books/${book_id}`);
        return response.data;
    } catch (error) {
        console.error("❌ Error fetching book details:", error);
        throw (
            error.response?.data || {
                message: "Failed to fetch book details. Please try again later.",
            }
        );
    }
}

export const updateBook = async (book_id, bookData) => {
    try {
        const response = await api.put(`/v1/library/books/${book_id}`, bookData);
        return response.data;
    } catch (error) {
        console.error("❌ Error updating book:", error);
        throw (
            error.response?.data || {
                message: "Failed to update book. Please check your input and try again.",
            }
        );
    }
}

export const deleteBook = async (book_id) => {
    try {
        const response = await api.delete(`/v1/library/books/${book_id}`);
        return response.data;
    } catch (error) {
        console.error("❌ Error deleting book:", error);
        throw (
            error.response?.data || {
                message: "Failed to delete book. Please try again later.",
            }
        );
    }
}

export const bulkUploadBooks = async (file) => {
    try {
        const formData = new FormData();
        formData.append("file", file);

        const response = await api.post("/v1/library/books/bulk-upload", formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });

        return response.data;
    } catch (error) {
        console.error("❌ Error bulk uploading books:", error);
        throw (
            error.response?.data || {
                message: "Failed to bulk upload books. Please try again.",
            }
        );
    }
};
