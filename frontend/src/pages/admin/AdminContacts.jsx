
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Search,
  RefreshCw,
  Trash2,
  Mail,
  AlertCircle,
  Inbox,
} from "lucide-react";

export default function AdminContacts() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedContact, setSelectedContact] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchContacts = async () => {
    try {
      const res = await axios.get("/admin/contacts", { withCredentials: true });
      setContacts(res.data.contacts || res.data);
      setError("");
    } catch (err) {
      setError("Failed to load messages.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Delete this message?")) return;
    try {
      await axios.delete(`/admin/contacts/${id}`, { withCredentials: true });
      setContacts(contacts.filter((c) => c._id !== id));
      if (selectedContact?._id === id) setSelectedContact(null);
    } catch (err) {
      alert("Failed to delete.");
    }
  };

  const filteredContacts = contacts.filter((msg) =>
    msg.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    msg.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    msg.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
    msg.message.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F7F5] flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin h-10 w-10 border-[3px] border-[#26364A] border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-[#737373] text-sm font-medium">Loading messages...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F7F7F5] flex items-center justify-center p-8">
        <div className="bg-white border border-[#E8E6E1] rounded-xl p-8 max-w-md w-full text-center shadow-sm">
          <AlertCircle size={30} strokeWidth={1.5} className="text-[#737373] mx-auto mb-4" />
          <h3 className="text-[#171717] font-semibold text-lg mb-2">Something went wrong</h3>
          <p className="text-[#737373] text-sm">{error}</p>
          <button
            onClick={fetchContacts}
            className="mt-4 bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-lg text-sm transition"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F7F5] p-6">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="bg-white rounded-xl border border-[#E8E6E1] p-6 mb-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-semibold tracking-tight text-[#171717]">
                  Contact Submissions
                </h1>
                <span className="bg-[#F1F2F2] text-[#26364A] px-3 py-1 rounded-full text-sm font-semibold">
                  {contacts.length}
                </span>
              </div>
              <p className="text-[#737373] text-sm mt-1">
                Manage and respond to customer inquiries
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search messages..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full sm:w-64 px-4 py-2 pl-10 border border-[#E8E6E1] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#26364A]/10 focus:border-[#26364A] bg-[#FAFAF9] text-[#171717] placeholder-[#A3A3A3]"
                />
                <Search
                  size={16}
                  strokeWidth={1.7}
                  className="absolute left-3 top-2.5 text-[#A3A3A3]"
                />
              </div>

              <button
                onClick={fetchContacts}
                className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm transition flex items-center gap-2"
              >
                <RefreshCw size={15} strokeWidth={1.8} />
                Refresh
              </button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-[#E8E6E1] p-5 shadow-sm">
            <p className="text-[#8A8985] text-xs font-medium uppercase tracking-[0.12em]">
              Total Messages
            </p>
            <p className="text-[#171717] text-3xl font-semibold mt-2">
              {contacts.length}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-[#E8E6E1] p-5 shadow-sm">
            <p className="text-[#8A8985] text-xs font-medium uppercase tracking-[0.12em]">
              Today
            </p>
            <p className="text-[#171717] text-3xl font-semibold mt-2">
              {contacts.filter(
                (msg) =>
                  new Date(msg.createdAt).toDateString() ===
                  new Date().toDateString()
              ).length}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-[#E8E6E1] p-5 shadow-sm">
            <p className="text-[#8A8985] text-xs font-medium uppercase tracking-[0.12em]">
              This Week
            </p>
            <p className="text-[#171717] text-3xl font-semibold mt-2">
              {contacts.filter((msg) => {
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                return new Date(msg.createdAt) >= weekAgo;
              }).length}
            </p>
          </div>
        </div>

        {/* Messages List */}
        {filteredContacts.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#E8E6E1] p-12 text-center shadow-sm">
            <Inbox
              size={34}
              strokeWidth={1.3}
              className="text-[#A3A3A3] mx-auto mb-4"
            />
            <h3 className="text-[#171717] font-semibold text-lg mb-2">
              {searchTerm ? "No matching messages found" : "No messages yet"}
            </h3>
            <p className="text-[#737373] text-sm">
              {searchTerm
                ? "Try adjusting your search terms"
                : "Messages will appear here when customers contact you"}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredContacts.map((msg) => (
              <div
                key={msg._id}
                className="bg-white rounded-xl border border-[#E8E6E1] p-6 shadow-sm hover:shadow-md hover:border-[#D6D3CC] transition-all duration-200"
              >
                <div className="flex flex-col lg:flex-row lg:items-start gap-4">

                  {/* Customer Initial */}
                  <div className="flex-shrink-0">
                    <div className="w-11 h-11 rounded-full bg-[#F1F2F2] flex items-center justify-center text-[#26364A] font-semibold text-base">
                      {msg.name.charAt(0).toUpperCase()}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center flex-wrap gap-2 mb-1">
                          <h3 className="text-[#171717] font-semibold text-base">
                            {msg.name}
                          </h3>
                          <span className="bg-[#F1F2F2] text-[#455468] px-2.5 py-1 rounded-md text-xs font-medium">
                            {msg.subject}
                          </span>
                        </div>

                        <a
                          href={`mailto:${msg.email}`}
                          className="text-[#737373] hover:text-[#26364A] text-sm flex items-center gap-1.5 transition-colors"
                        >
                          <Mail size={14} strokeWidth={1.6} />
                          {msg.email}
                        </a>
                      </div>

                      <div className="flex items-center gap-3 flex-shrink-0">
                        <span className="text-[#8A8985] text-xs whitespace-nowrap">
                          {new Date(msg.createdAt).toLocaleString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>

                        <button
                          onClick={() => handleDelete(msg._id)}
                          className="text-[#A3A3A3] hover:text-[#9B3D3D] transition p-1 rounded hover:bg-[#F7F3F1]"
                          title="Delete"
                        >
                          <Trash2 size={17} strokeWidth={1.6} />
                        </button>
                      </div>
                    </div>

                    {/* Message Preview */}
                    <div className="mt-4 p-4 bg-[#FAFAF9] rounded-lg border border-[#EFEEE9]">
                      <p className="text-[#525252] text-sm whitespace-pre-wrap leading-relaxed">
                        {msg.message.length > 200 ? (
                          <>
                            {msg.message.substring(0, 200)}...
                            <button
                              onClick={() =>
                                setSelectedContact(
                                  selectedContact?._id === msg._id ? null : msg
                                )
                              }
                              className="text-[#26364A] hover:text-[#171717] font-semibold ml-1"
                            >
                              {selectedContact?._id === msg._id
                                ? "Show less"
                                : "Read more"}
                            </button>
                          </>
                        ) : (
                          msg.message
                        )}
                      </p>

                      {selectedContact?._id === msg._id &&
                        msg.message.length > 200 && (
                          <div className="mt-3 pt-3 border-t border-[#E8E6E1]">
                            <p className="text-[#525252] text-sm whitespace-pre-wrap leading-relaxed">
                              {msg.message}
                            </p>
                          </div>
                        )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
