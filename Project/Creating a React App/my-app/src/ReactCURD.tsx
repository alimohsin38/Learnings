import { useState } from 'react'

function ReactCURD() {
  const [users, setUsers] = useState([
    {id: 1, name: 'John', email: 'john@example.com'},
    {id: 2, name: 'Jane', email: 'jane@example.com'}
  ])

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [editedId, setEditedId] = useState(null);

  const addUser = () =>{
    if(!name || ! email) return;

    const newUser = {id: Date.now(), name, email}
    setUsers([...users, newUser]);
    setName('');
    setEmail('');
  }

  const deleteUser = (id: any) =>{
    setUsers(users.filter(user => user.id != id));
  }

  const editUser = (user: any)=>{
    setName(user.name);
    setEmail(user.email);
    setEditedId(user.id);
  }

  const updateUsers = ()=>{
    const updatedUsers = users.map((user)=>{
        return (user.id === editedId ? {...user, name, email} : user)
      });

    setUsers(updatedUsers);
    setName('');
    setEmail('');
    setEditedId(null);
  }

  return (
    <div>
      <input placeholder={'Name'} value={name} onChange={(e)=>{setName(e.target.value)}} /> &nbsp;&nbsp;&nbsp;
      <input placeholder={'email'} value={email} onChange={(e)=>{setEmail(e.target.value)}} />&nbsp;&nbsp;&nbsp;
      {editedId ? <button onClick={updateUsers}>Update</button> : <button onClick={addUser}>Add</button>}

      <hr />

      {users.map((user)=>{
        return (
          <div key={user.id}>
              <span>{user.name} &nbsp;&nbsp;&nbsp;</span>
              <span>{user.email} &nbsp;&nbsp;&nbsp;</span>
              <button onClick={()=>{editUser(user)}}>Edit</button>&nbsp;&nbsp;&nbsp;
              <button onClick={()=>{deleteUser(user.id)}}>Delete</button>
          </div>
        )})}

        <hr />

    </div>
  )
}
export default ReactCURD