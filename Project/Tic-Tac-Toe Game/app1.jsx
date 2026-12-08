import { useState } from 'react'
import React from 'react';

function UserList() {
    const [users, setUsers] = useState([
        { id: 1, name: "A" },
        { id: 2, name: "B" },
    ]);

    const updateUser = (id) => {
        const user = users.find((u) => u.id === id);

        if (user) {
            user.name = "Updated";
        }

        setUsers(users);
    };

    return (
        <div>
            <h2>User List</h2>

            {
                users.map((user) => (
                    <div key={user.id}>
                        <span>{user.name}</span>
                        <button onClick={() => updateUser(user.id)}>Update</button>
                    </div>
                ))
            }
        </div>
    )
}

function App() {
    const styles = {
        main: {
            padding: '20px',
        },
        title: {
            color: '#5C6AC4'
        },
    };

    return (
        <div style={styles.main}>
            <h1 style={styles.title}>Hello, World!</h1>
            <div>
                <UserList />
            </div>
        </div>
    )
}

export default App