import { useEffect, useState, useRef } from "react";
import VisitorNavbar from "./VisitorNavbar";
import Footer from "../../components/Footer";
import API from "../../api/axios";

export default function Messages() {
  const [convos, setConvos] = useState([]);
  const [selected, setSelected] = useState(null);
  const [body, setBody] = useState("");
  const [newRecipient, setNewRecipient] = useState("");
  const [showNew, setShowNew] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => { fetchConvos(); }, []);
  useEffect(() => { scrollToBottom(); }, [selected]);

  // Fetch existing conversations
  const fetchConvos = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await API.get("/messages", { headers: { Authorization: `Bearer ${token}` } });
      setConvos(res.data || []);
      if (res.data && res.data.length) setSelected(res.data[0]);
    } catch (err) { console.error(err); }
  };

  // Send message in selected conversation
  const send = async () => {
    if (!selected || !body.trim()) return;
    try {
      const token = localStorage.getItem("token");
      const res = await API.post(
        `/messages/${selected.with}/send`,
        { body },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setConvos(prev => prev.map(c => c.with === selected.with
        ? { ...c, messages: [...c.messages, res.data], lastMessage: res.data.body, unread: 0 }
        : c
      ));
      setBody("");
      scrollToBottom();
    } catch (err) {
      console.error(err);
      alert("Could not send message.");
    }
  };

  // Start new conversation by email
  const startNew = async () => {
    if (!newRecipient.trim()) return;
    try {
      const token = localStorage.getItem("token");
      const res = await API.post(
        "/messages/start",
        { with: newRecipient },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (!res.data || !res.data.with) {
        alert("Email not found in our system.");
        return;
      }

      const conv = {
        ...res.data,
        messages: [],
        lastMessage: "",
        unread: 0
      };

      setConvos(prev => [conv, ...prev]);
      setSelected(conv);
      setNewRecipient("");
      setShowNew(false);
    } catch (err) {
      console.error(err);
      alert("Could not start conversation.");
    }
  };

  const scrollToBottom = () => {
    if (messagesEndRef.current) messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-vh-100 bg-light">

      {/* Hero Section */}
      <section
        className="position-relative d-flex justify-content-center align-items-center text-center text-light"
        style={{ minHeight: "35vh", width: "100vw", overflow: "hidden", paddingTop: 80 }}
      >
        <video
          autoPlay
          loop
          muted
          playsInline
          style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover" }}
        >
          <source src="/assets/landing.mp4" type="video/mp4" />
        </video>

        <div className="position-absolute w-100 h-100" style={{ background: "rgba(0,0,0,0.5)", zIndex: 0 }} />

        <div
          className="position-relative p-4 p-md-5 rounded shadow-lg"
          style={{ maxWidth: "800px", background: "rgba(255,255,255,0.12)", backdropFilter: "blur(12px)", color: "#fff", zIndex: 1 }}
        >
          <h1 className="display-4 fw-bold mb-2">Messages</h1>
          <p className="lead mb-0">Connect with exhibitors and stay updated.</p>
          <button
            className="btn mt-3"
            onClick={() => setShowNew(true)}
            style={{ borderRadius: 12, background: "linear-gradient(90deg,#2e7d32,#56ab2f)", color: "#fff", padding: "10px 30px", fontWeight: 600 }}
          >
            + New Conversation
          </button>
        </div>
      </section>

      {/* Conversations Section */}
      <section className="container py-5">
        <div className="row g-4">
          {/* Conversation List */}
          <div className="col-md-4">
            <div className="list-group shadow-sm rounded">
              {convos.length ? convos.map(c => (
                <button
                  key={c.with}
                  className={`list-group-item list-group-item-action ${selected?.with === c.with ? "active" : ""}`}
                  onClick={() => setSelected(c)}
                  style={{ borderRadius: 8, marginBottom: 4 }}
                >
                  <strong>{c.name}</strong>
                  <div className="small text-white-50">{c.lastMessage?.slice(0, 60)}</div>
                </button>
              )) : (
                <div className="p-4 bg-white rounded shadow-sm text-center">
                  No messages yet
                </div>
              )}
            </div>
          </div>

          {/* Conversation Chat */}
          <div className="col-md-8">
            <div className="card shadow-sm rounded p-3" style={{ minHeight: 400, display: "flex", flexDirection: "column" }}>
              {selected ? (
                <>
                  <div className="mb-3 border-bottom pb-2">
                    <h5 className="fw-bold">{selected.name}</h5>
                    <small className="text-muted">Conversation</small>
                  </div>

                  <div style={{ flexGrow: 1, overflowY: "auto", padding: "10px 15px", background: "#f8f9fa", borderRadius: 8 }}>
                    {selected.messages && selected.messages.map((m, i) => (
                      <div key={i} className={`mb-2 d-flex ${m.fromMe ? "justify-content-end" : ""}`}>
                        <div style={{
                          maxWidth: "75%",
                          padding: "8px 12px",
                          borderRadius: 16,
                          background: m.fromMe ? "#d1ffd6" : "#fff",
                          boxShadow: "0 1px 4px rgba(0,0,0,0.05)"
                        }}>
                          <small className="text-muted">{m.body}</small>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef}></div>
                  </div>

                  <div className="mt-3 d-flex gap-2">
                    <input
                      className="form-control rounded"
                      placeholder="Write a message..."
                      value={body}
                      onChange={(e) => setBody(e.target.value)}
                    />
                    <button
                      className="btn"
                      onClick={send}
                      style={{ background: "linear-gradient(90deg,#2e7d32,#56ab2f)", color: "#fff", borderRadius: 8 }}
                    >
                      Send
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center text-muted p-5 flex-grow-1">
                  Select a conversation to view messages
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* New Conversation Modal */}
      {showNew && (
        <div className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center" style={{ background: "rgba(0,0,0,0.5)", zIndex: 1050 }}>
          <div className="bg-white p-4 rounded shadow-lg" style={{ maxWidth: 400, width: "90%" }}>
            <h5 className="fw-bold mb-3">Start New Conversation</h5>
            <input
              className="form-control mb-3"
              placeholder="Enter recipient email"
              value={newRecipient}
              onChange={(e) => setNewRecipient(e.target.value)}
            />
            <div className="d-flex justify-content-end gap-2">
              <button className="btn btn-secondary" onClick={() => setShowNew(false)}>Cancel</button>
              <button className="btn" onClick={startNew} style={{ background: "linear-gradient(90deg,#2e7d32,#56ab2f)", color: "#fff" }}>Start</button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
