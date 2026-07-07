import React, { useState } from 'react'

const Card = ({name,price,rating}) => {

    const [showdetails,setshowdetails] = useState()
  return (
    <div>
      <h2>Name:{name}</h2>

      <button onClick={ ()=>setshowdetails(!showdetails)} >
           {showdetails ? "hide": "show"}
      </button>

      {showdetails && (
        <>
        <h3>price:{price}</h3>
        <h3>Rating:{rating}</h3>
        
        </>
      )}
    </div>
  )
}

export default Card
