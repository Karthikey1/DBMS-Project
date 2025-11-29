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
//         style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '4px', marginRight: '8px' }}
//       />
//       <button
//         type="submit"
//         style={{ padding: '8px 12px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
//       >
//         Search
//       </button>
//     </form>
//   );
// }

// export default SearchBar;
