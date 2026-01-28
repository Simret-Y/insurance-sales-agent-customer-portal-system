import React, { useEffect, useState } from "react";
import API from "../api/api";

const AdminDashboard = () => {
  const [customers, setCustomers] = useState([]);
  const [agents, setAgents] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [newAgentEmail, setNewAgentEmail] = useState("");
  const [newAgentName, setNewAgentName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [custRes, agentRes, policyRes] = await Promise.all([
          API.get("/users/customers"),
          API.get("/users/agents"),
          API.get("/policies"),
        ]);
        setCustomers(custRes.data);
        setAgents(agentRes.data);
        setPolicies(policyRes.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load data");
      }
    };
    fetchData();
  }, []);

  const handleCreateAgent = async () => {
    try {
      const res = await API.post("/users", {
        name: newAgentName,
        email: newAgentEmail,
        role: "agent",
        password: "password123" // default password
      });
      setAgents([...agents, res.data]);
      setNewAgentEmail("");
      setNewAgentName("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create agent");
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Admin Dashboard</h2>
      {error && <div className="text-red-500 mb-2">{error}</div>}

      {/* Create Agent */}
      <div className="mb-6">
        <h3 className="text-xl font-semibold mb-2">Create Agent</h3>
        <div className="flex space-x-2">
          <input
            type="text"
            placeholder="Agent Name"
            value={newAgentName}
            onChange={(e) => setNewAgentName(e.target.value)}
            className="border p-1 rounded"
          />
          <input
            type="email"
            placeholder="Agent Email"
            value={newAgentEmail}
            onChange={(e) => setNewAgentEmail(e.target.value)}
            className="border p-1 rounded"
          />
          <button
            className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
            onClick={handleCreateAgent}
          >
            Create Agent
          </button>
        </div>
      </div>

      {/* Customers Table */}
      <div className="mb-6">
        <h3 className="text-xl font-semibold mb-2">Customers</h3>
        <table className="min-w-full border">
          <thead className="bg-gray-200">
            <tr>
              <th className="border px-2 py-1">ID</th>
              <th className="border px-2 py-1">Name</th>
              <th className="border px-2 py-1">Email</th>
            </tr>
          </thead>
          <tbody>
            {customers.map(c => (
              <tr key={c._id}>
                <td className="border px-2 py-1">{c._id}</td>
                <td className="border px-2 py-1">{c.name}</td>
                <td className="border px-2 py-1">{c.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Agents Table */}
      <div className="mb-6">
        <h3 className="text-xl font-semibold mb-2">Agents</h3>
        <table className="min-w-full border">
          <thead className="bg-gray-200">
            <tr>
              <th className="border px-2 py-1">ID</th>
              <th className="border px-2 py-1">Name</th>
              <th className="border px-2 py-1">Email</th>
            </tr>
          </thead>
          <tbody>
            {agents.map(a => (
              <tr key={a._id}>
                <td className="border px-2 py-1">{a._id}</td>
                <td className="border px-2 py-1">{a.name}</td>
                <td className="border px-2 py-1">{a.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Policies Table */}
      <div className="mb-6">
        <h3 className="text-xl font-semibold mb-2">Policies</h3>
        <table className="min-w-full border">
          <thead className="bg-gray-200">
            <tr>
              <th className="border px-2 py-1">ID</th>
              <th className="border px-2 py-1">Type</th>
              <th className="border px-2 py-1">Status</th>
              <th className="border px-2 py-1">Start Date</th>
              <th className="border px-2 py-1">End Date</th>
            </tr>
          </thead>
          <tbody>
            {policies.map(p => (
              <tr key={p._id}>
                <td className="border px-2 py-1">{p._id}</td>
                <td className="border px-2 py-1">{p.type}</td>
                <td className="border px-2 py-1">{p.status}</td>
                <td className="border px-2 py-1">{new Date(p.startDate).toLocaleDateString()}</td>
                <td className="border px-2 py-1">{new Date(p.endDate).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;
