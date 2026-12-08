import React, { useState, useCallback } from "react";
 
const ChildComponent = React.memo(({ onButtonClick }) => {
  console.log("childcomponent rendered");
  return <button onClick={onButtonClick}> click Button </button>;
});
 
export default function App() {
  const [count, setCount] = useState(0);
 
  const handleClick = useCallback(() => {
      console.log("button clicked");
    }, []);
 
  return (
    <div>
      <h1>count: {count}</h1>
      <button onClick={() => setCount(count + 1)}>increment count</button>
      <ChildComponent onButtonClick={handleClick} />
    </div>
  );
}