import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import API from '../api/api';
import { getUser } from '../utils/auth';
import Loading from '../components/Loading';

const Policies = () => {
  const user = getUser();
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', type: '', premium: '' });

  // Fetch policies
  const fetchPolicies = async () => {
    try {
      const { data } = await API.get('/policies');
      setPolicies(data);
    } catch (err) {
      console.log(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPolicies();
  }, []);

  // Admin: add policy
  const addPolicy = async (e) => {
    e.preventDefault();
    try {
      await API.post('/policies', form);
      setForm({ name: '', type: '', premium: '' });
      fetchPolicies();
    } catch (err) {
      console.log(err);
    }
  };

  // Admin: delete policy
  const deletePolicy = async (id) => {
    try {
      await API.delete(`/policies/${id}`);
      fetchPolicies();
    } catch (err) {
      console.log(err);
    }
  };

  // Customer: buy policy
  const buyPolicy = async (id) => {
    try {
      await API.post(`/policies/${id}/buy`);
      alert('Policy purchased successfully');
    } catch (err) {
      console.log(err);
    }
  };

  if (loading) return <Loading />;

  return (
    <div>
      <Navbar />
      <div className="p-6">
        <h2 className="text-2xl font-bold mb-4">Policies</h2>

        {user.role === 'admin' && (
          <form onSubmit={addPolicy} className="mb-4 space-y-2 max-w-md">
            <input type="text" placeholder="Name" className="w-full border p-2 rounded"
                   value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            <input type="text" placeholder="Type" className="w-full border p-2 rounded"
                   value={form.type} onChange={e => setForm({...form, type: e.target.value})} required />
            <input type="number" placeholder="Premium" className="w-full border p-2 rounded"
                   value={form.premium} onChange={e => setForm({...form, premium: e.target.value})} required />
            <button className="bg-blue-600 text-white px-4 py-2 rounded">Add Policy</button>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {policies.map(policy => (
            <div key={policy._id} className="border p-4 rounded shadow">
              <h3 className="font-bold">{policy.name}</h3>
              <p>Type: {policy.type}</p>
              <p>Premium: ${policy.premium}</p>
              {user.role === 'admin' && (
                <button onClick={() => deletePolicy(policy._id)}
                        className="bg-red-500 text-white px-2 py-1 mt-2 rounded">Delete</button>
              )}
              {user.role === 'customer' && (
                <button onClick={() => buyPolicy(policy._id)}
                        className="bg-green-500 text-white px-2 py-1 mt-2 rounded">Buy</button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Policies;
