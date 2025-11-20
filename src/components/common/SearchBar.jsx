// import React, { useState } from 'react';

// function SearchBar({ onSearch }) {
//   const [searchTerm, setSearchTerm] = useState('');

//   const handleChange = (event) => {
//     setSearchTerm(event.target.value);
//   };

//   const handleSubmit = (event) => {
//     event.preventDefault();
//     if (onSearch) {
//       onSearch(searchTerm);
//     }
//   };

//   return (
//     <form onSubmit={handleSubmit} style={{ display: 'flex', alignItems: 'center' }}>
//       <input
//         type="text"
//         placeholder="Search..."
//         value={searchTerm}
//         onChange={handleChange}
