// AuthContext.js
import React, { createContext, useState } from "react";

export const AuthContext = createContext();

export const dummyUsers = [
  { id: 1, email: "user@gmail.com", password: "123456", role: "user", username: "user1", first_name: "Jane", last_name: "Doe", phone: "09123456783"  },
  { id: 2, email: "admin@gmail.com", password: "admin123", role: "admin", username: "admin1", first_name: "Jane", last_name: "Doe", phone: "09123456788" },
  { id: 3, email: "admin2@gmail.com", password: "admin456", role: "admin", username: "admin2", first_name: "John", last_name: "Smith", phone: "09234567890" },
];

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([...dummyUsers]);

  const login = (email, password) => {
    const foundUser = users.find((u) => u.email === email && u.password === password);
    if (foundUser) {
      setUser(foundUser);
      return foundUser;
    }
    return null;
  };

  const register = (newUser) => {
    const exists = users.some((u) => u.email === newUser.email);
    if (exists) return false;
    setUsers((prev) => [...prev, newUser]);
    return true;
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};
