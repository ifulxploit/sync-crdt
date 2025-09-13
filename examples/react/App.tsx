import React, { useState, useEffect } from 'react';
import { SyncDoc } from '../../src/core/SyncDoc';
import { useSharedMap } from '../../src/hooks/useSharedMap';

const ReactExample: React.FC = () => {
  const [syncDoc, setSyncDoc] = useState<SyncDoc | null>(null);
  const [users, setUser, deleteUser] = useSharedMap(syncDoc, 'users');
  const [newUserName, setNewUserName] = useState('');

  useEffect(() => {
    // Initialize SyncDoc
    const doc = new SyncDoc({
      serverUrl: 'ws://localhost:1234',
      room: 'react-example-room',
      persistence: true,
    });

    setSyncDoc(doc);

    return () => {
      doc.destroy();
    };
  }, []);

  const addUser = () => {
    if (newUserName.trim()) {
      setUser(Date.now().toString(), { name: newUserName, online: true });
      setNewUserName('');
    }
  };

  return (
    <div>
      <h1>Collaborative User List</h1>
      
      <div>
        <input
          type="text"
          value={newUserName}
          onChange={(e) => setNewUserName(e.target.value)}
          placeholder="Enter user name"
        />
        <button onClick={addUser}>Add User</button>
      </div>

      <div>
        <h2>Users</h2>
        {users ? (
          Array.from(users.keys()).map((key) => (
            <div key={key} style={{ margin: '10px', padding: '10px', border: '1px solid #ccc' }}>
              <span>{users.get(key).name}</span>
              <button onClick={() => deleteUser(key)} style={{ marginLeft: '10px' }}>
                Remove
              </button>
            </div>
          ))
        ) : (
          <p>No users yet</p>
        )}
      </div>
    </div>
  );
};

export default ReactExample;