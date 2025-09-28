import React, { useState } from "react";
import { connect } from "react-redux";
import { setCharacterAngle } from "../../redux/character/actions";
import UndoIcon from "@material-ui/icons/Undo";
import Paper from "@material-ui/core/Paper";

const TurnAntiClockWise = ({ character, characterAngle, comp_id }) => {
  const [angle, setAngle] = useState(15);

  // handle anti-clockwise rotation
  const handleClick = () => {
    const el = document.getElementById(`${character.active}-div`);
    if (!el) return;
    
    const character_angle = character.characters.find(
      (x) => x.id === character.active
    );
    if (character_angle) {
      const newAngle = character_angle.angle - angle;
      el.style.transform = `rotate(${newAngle}deg)`;
      characterAngle(newAngle);
    }
  };

  return (
    <Paper elevation={3}>
      <div className="rounded text-center bg-blue-500 p-2 my-2">
        <div className="grid grid-cols-2 my-2">
          <div className="text-white">Degrees</div>
          <input
            className="mx-2 p-1 py-0 text-center text-black"
            type="number"
            value={angle}
            onChange={(e) => {
              setAngle(parseInt(e.target.value) || 0);
            }}
          />
        </div>
        <div
          id={comp_id}
          className="rounded flex bg-blue-600 text-white px-2 py-1 my-2 text-sm cursor-pointer text-center"
          onClick={() => handleClick()}
        >
          <div className="flex mx-auto">
            Turn
            <UndoIcon className="mx-2" />
            {angle} degrees
          </div>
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

// mapping function to component
const mapDispatchToProps = (dispatch) => {
  return {
    characterAngle: (angle) => dispatch(setCharacterAngle(angle)),
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(TurnAntiClockWise);
