import React, { useState } from "react";
import { connect } from "react-redux";
import Paper from "@material-ui/core/Paper";

const GotoXY = ({ character, comp_id }) => {
  const [state, setState] = useState({
    goto_x: 0,
    goto_y: 0,
  });

  // go to position X and Y
  const gotoXY = () => {
    const el = document.getElementById(`${character.active}-div`);
    if (!el) return;
    
    el.style.position = "relative";
    el.style.left = state.goto_x + "px";
    el.style.top = state.goto_y + "px";
  };
  
  return (
    <Paper elevation={3}>
      <div className="rounded text-center bg-blue-500 p-2 my-2">
        <div className="grid grid-cols-2 my-2">
          <div className="text-white">X</div>
          <input
            className="mx-2 p-1 py-0 text-center text-black"
            type="number"
            value={state.goto_x}
            onChange={(e) => {
              setState({ ...state, goto_x: parseInt(e.target.value) || 0 });
            }}
          />
        </div>
        <div className="grid grid-cols-2 my-2">
          <div className="text-white">Y</div>
          <input
            className="mx-2 p-1 py-0 text-center text-black"
            type="number"
            value={state.goto_y}
            onChange={(e) => {
              setState({ ...state, goto_y: parseInt(e.target.value) || 0 });
            }}
          />
        </div>
        <div
          id={comp_id}
          className="rounded text-center bg-blue-600 text-white px-2 py-1 my-2 text-sm cursor-pointer"
          onClick={() => gotoXY()}
        >
          Go to x: {state.goto_x} y: {state.goto_y}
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

export default connect(mapStateToProps)(GotoXY);
