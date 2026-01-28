import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import API from '../api/api';
import { getUser } from '../utils/auth';
import Loading from '../components/Loading';

const Claims = () => {
  const user = getUser();
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ policyId: '', description: '' });

  const fetchClaims = async () => {
    try {
      const { data } = await API.get('/claims');
      setClaims(data);
    } catch (err) {
      console.log(err);
    }
    setLoading(false);
  };

  useEffect(() => { fetchClaims(); }, []);

  // Customer: file claim
  const fileClaim = async (e) => {
    e.preventDefault();
    try {
      await API.post('/claims', form);
      setForm({ policyId: '', description: '' });
      fetchClaims();
    } catch (err) { console.log(err); }
  };

  // Agent/Admin: approve/reject
  const updateClaim = async (id, status) => {
    try {
      await API.put(`/claims/${id}`, { status });
      fetchClaims();
    } catch (err) { console.log(err); }
  };

  if (loading) return <Loading />;

  return (
    <div>
      <Navbar />
      <div className="p-6">
        <h2 className="text-2xl font-bold mb-4">Claims</h2>

        {user.role === 'customer' && (
          <form onSubmit={fileClaim} className="mb-4 space-y-2 max-w-md">
            <input type="text" placeholder="Policy ID" className="w-full border p-2 rounded"
                   value={form.policyId} onChange={e => setForm({...form, policyId: e.target.value})} required />
            <textarea placeholder="Description" className="w-full border p-2 rounded"
                      value={form.description} onChange={e => setForm({...form, description: e.target.value})} required />
            <button className="bg-green-500 text-white px-4 py-2 rounded">File Claim</button>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {claims.map(claim => (
            <div key={claim._id} className="border p-4 rounded shadow">
              <p><strong>Policy ID:</strong> {claim.policyId}</p>
              <p><strong>Description:</strong> {claim.description}</p>
              <p><strong>Status:</strong> {claim.status}</p>
              <p><strong>Filed By:</strong> {claim.user.name}</p>
              {(user.role === 'agent' || user.role === 'admin') && claim.status === 'pending' && (
                <div className="space-x-2 mt-2">
                  <button onClick={() => updateClaim(claim._id, 'approved')}
                          className="bg-green-500 text-white px-2 py-1 rounded">Approve</button>
                  <button onClick={() => updateClaim(claim._id, 'rejected')}
                          className="bg-red-500 text-white px-2 py-1 rounded">Reject</button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Claims;
