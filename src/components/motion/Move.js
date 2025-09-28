import React, { useState } from "react";
import { connect } from "react-redux";
import Paper from "@material-ui/core/Paper";

// Move Component for Sidebar
const Move = ({ character, comp_id }) => {
  const [steps, setSteps] = useState(10);

  // Function used for moving Sprite
  const handleClick = () => {
    const el = document.getElementById(`${character.active}-div`);
    if (!el) return;

    const currentLeft = el.offsetLeft;
    const currentTop = el.offsetTop;
    
    // Calculate new position based on current angle
    const angle = character.characters.find(c => c.id === character.active)?.angle || 0;
    const radians = (angle * Math.PI) / 180;
    
    const newLeft = currentLeft + steps * Math.cos(radians);
    const newTop = currentTop + steps * Math.sin(radians);
    
    el.style.position = "relative";
    el.style.left = newLeft + "px";
    el.style.top = newTop + "px";
  };

  return (
    <Paper elevation={3}>
      <div className="rounded text-center bg-blue-500 p-2 my-2">
        <div className="grid grid-cols-2 my-2">
          <div className="text-white">Steps</div>
          <input
            type="number"
            className="text-black text-center w-16 mx-2"
            value={steps}
            onChange={(e) => setSteps(parseInt(e.target.value) || 0)}
          />
        </div>
        <div
          id={comp_id}
          className="rounded flex flex-row flex-wrap bg-blue-600 text-white px-2 py-1 my-2 text-sm cursor-pointer"
          onClick={() => handleClick()}
        >
          {`Move ${steps} steps`}
        </div>
      </div>
    </Paper>
  );
};

// mapping state to component
const mapStateToProps = (state) => {
  return {
    character: state.character,
  };
};

export default connect(mapStateToProps)(Move);
