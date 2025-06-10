import { Modal, message } from "antd";
import { useEffect, useState } from "react";
import AdminHeader from "../components/AdminHeader";
import Footer from "../components/Footer";

export const Faqs = () => {
    const [faqs, setFaqs] = useState([]);
    const [newQuestion, setNewQuestion] = useState("");
    const [newAnswer, setNewAnswer] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [editingQuestion, setEditingQuestion] = useState("");
    const [editingAnswer, setEditingAnswer] = useState("");

    const API_URL = "http://localhost:8081/api/faqs";
    const accessToken = localStorage.getItem("accessToken");

    const fetchWithAuth = (url, options = {}) => {
        if (!accessToken) {
            message.error("Unauthorized: No access token");
            return Promise.reject("Unauthorized");
        }

        return fetch(url, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
                ...(options.headers || {}),
            },
        });
    };

    useEffect(() => {
        const fetchFaqs = async () => {
            try {
                const response = await fetchWithAuth(API_URL);
                const data = await response.json();

                if (!response.ok) {
                    console.error("Error fetching FAQs:", data?.message || response.statusText);
                    return;
                }

                setFaqs(data);
            } catch (err) {
                console.error("Network error fetching FAQs:", err);
            }
        };

        fetchFaqs();
    }, []);

    const handleAddFAQ = async () => {
        if (!newQuestion || !newAnswer) return;

        try {
            const response = await fetchWithAuth(API_URL, {
                method: "POST",
                body: JSON.stringify({ question: newQuestion, answer: newAnswer }),
            });

            const data = await response.json();

            if (!response.ok) {
                message.error(data?.message || "Failed to add FAQ");
                return;
            }

            setFaqs([data, ...faqs]);
            setNewQuestion("");
            setNewAnswer("");
            message.success("FAQ added successfully");
        } catch (err) {
            message.error("Network error adding FAQ");
        }
    };

    const confirmDeleteFAQ = (id) => {
        Modal.confirm({
            title: "Are you sure you want to delete this FAQ?",
            content: "This action cannot be undone.",
            okText: "Delete",
            okType: "danger",
            cancelText: "Cancel",
            onOk: () => handleDeleteFAQ(id),
        });
    };

    const handleDeleteFAQ = async (id) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/${id}`, { method: "DELETE" });
            const data = await response.json();

            if (data.status === "success") {
                setFaqs(faqs.filter((faq) => faq.id !== id));
                message.success("FAQ deleted successfully");
            } else {
                message.error(data.message || "Failed to delete FAQ");
            }
        } catch (err) {
            message.error("Error deleting FAQ");
        }
    };

    const handleEditClick = (faq) => {
        setEditingId(faq.id);
        setEditingQuestion(faq.question);
        setEditingAnswer(faq.answer);
    };

    const handleCancelEdit = () => {
        setEditingId(null);
        setEditingQuestion("");
        setEditingAnswer("");
    };

    const handleUpdateFAQ = async () => {
        try {
            const response = await fetchWithAuth(`${API_URL}/${editingId}`, {
                method: "PATCH",
                body: JSON.stringify({ question: editingQuestion, answer: editingAnswer }),
            });

            const updatedFaq = await response.json();

            if (!response.ok) {
                message.error(updatedFaq?.message || "Failed to update FAQ");
                return;
            }

            setFaqs(faqs.map((faq) => (faq.id === updatedFaq.id ? updatedFaq : faq)));
            message.success("FAQ updated successfully");
            handleCancelEdit();
        } catch (err) {
            message.error("Error updating FAQ");
        }
    };

    return (
        <div className="flex flex-col min-h-screen justify-between bg-white">
            <AdminHeader />
            <div className="container mx-auto px-4 sm:px-6 py-6 text-[#3b3024] flex-1">
                <h1 className="text-3xl font-bold mb-4 text-center">Manage Faqs</h1>
                <p className="text-lg text-center mb-8">
                    Add, update and delete faqs.
                </p>

                {/* FAQ Table */}
                <div className="mb-10">
                    <h2 className="text-2xl font-semibold mb-3">Frequently Asked Questions</h2>
                    <div className="overflow-x-auto">
                        <table className="min-w-full border border-gray-300 bg-[#f8f4e3] shadow rounded-lg text-sm sm:text-base">
                            <thead>
                                <tr className="bg-[#503e35] text-white">
                                    <th className="px-4 py-2 text-left">Question</th>
                                    <th className="px-4 py-2 text-left">Answer</th>
                                    <th className="px-4 py-2 text-left">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {faqs.length > 0 ? (
                                    faqs.map((faq) => (
                                        <tr key={faq.id} className="border-b border-gray-300 hover:bg-gray-100">
                                            <td className="px-4 py-2 font-medium w-[30%]">
                                                {editingId === faq.id ? (
                                                    <input
                                                        className="w-full p-1 border rounded"
                                                        value={editingQuestion}
                                                        onChange={(e) => setEditingQuestion(e.target.value)}
                                                    />
                                                ) : (
                                                    faq.question
                                                )}
                                            </td>
                                            <td className="px-4 py-2 w-[50%]">
                                                {editingId === faq.id ? (
                                                    <textarea
                                                        className="w-full p-1 border rounded"
                                                        value={editingAnswer}
                                                        onChange={(e) => setEditingAnswer(e.target.value)}
                                                        rows={2}
                                                    />
                                                ) : (
                                                    faq.answer
                                                )}
                                            </td>
                                            <td className="px-4 py-2 w-[20%]">
                                                {editingId === faq.id ? (
                                                    <div className="flex flex-col sm:flex-row gap-2">
                                                        <button
                                                            onClick={handleUpdateFAQ}
                                                            className="bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700"
                                                        >
                                                            Save
                                                        </button>
                                                        <button
                                                            onClick={handleCancelEdit}
                                                            className="bg-gray-500 text-white px-2 py-1 rounded hover:bg-gray-600"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-col sm:flex-row gap-2">
                                                        <button
                                                            onClick={() => handleEditClick(faq)}
                                                            className="bg-[#6b4f3b] text-white px-2 py-1 rounded hover:bg-[#503e35]"
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            onClick={() => confirmDeleteFAQ(faq.id)}
                                                            className="bg-red-600 text-white px-2 py-1 rounded hover:bg-red-700"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="3" className="px-4 py-4 text-center">
                                            No FAQs available.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Add New FAQ */}
                <div className="mb-8">
                    <h2 className="text-2xl font-semibold mb-3">Add a New FAQ</h2>
                    <div className="bg-[#f8f4e3] p-4 rounded shadow-md grid gap-4">
                        <input
                            type="text"
                            placeholder="Enter question"
                            value={newQuestion}
                            onChange={(e) => setNewQuestion(e.target.value)}
                            className="w-full p-2 border rounded"
                        />
                        <textarea
                            placeholder="Enter answer"
                            value={newAnswer}
                            onChange={(e) => setNewAnswer(e.target.value)}
                            className="w-full p-2 border rounded"
                            rows="3"
                        />
                        <button
                            onClick={handleAddFAQ}
                            className="bg-[#503e35] text-white px-4 py-2 rounded hover:bg-[#3b3024]"
                        >
                            Add FAQ
                        </button>
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default Faqs;
