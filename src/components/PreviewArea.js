import React, { useState, useEffect } from "react";
import CatSprite from "./CatSprite";
import { connect } from "react-redux";
import { addCharacter, setActive } from "../redux/character/actions";
import { createStyles, makeStyles } from "@material-ui/core/styles";
import InputLabel from "@material-ui/core/InputLabel";
import MenuItem from "@material-ui/core/MenuItem";
import FormControl from "@material-ui/core/FormControl";
import Select from "@material-ui/core/Select";
import Button from "@material-ui/core/Button";
import AddCircleIcon from "@material-ui/icons/AddCircle";
import PlayArrowIcon from "@material-ui/icons/PlayArrow";
import StopIcon from "@material-ui/icons/Stop";

// Styling for MaterialUI Components
const useStyles = makeStyles((theme) =>
  createStyles({
    formControl: {
      margin: theme.spacing(1),
      minWidth: 120,
    },
    selectEmpty: {
      marginTop: theme.spacing(2),
    },
    button: {
      margin: 0,
    },
  })
);

function PreviewArea({ character, add_character, set_active, area_list }) {
  const classes = useStyles();
  const [active, setActive] = useState(character.active);
  const [isPlaying, setIsPlaying] = useState(false);
  const [spritePositions, setSpritePositions] = useState({});
  const [spriteAnimations, setSpriteAnimations] = useState({});
  const [collisionDetected, setCollisionDetected] = useState(false);
  const [collisionInfo, setCollisionInfo] = useState("");
  
  var pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
  let elmnt = null;

  // Collision detection function
  const checkCollision = (sprite1, sprite2) => {
    const el1 = document.getElementById(`${sprite1}-div`);
    const el2 = document.getElementById(`${sprite2}-div`);
    
    if (!el1 || !el2) return false;
    
    const rect1 = el1.getBoundingClientRect();
    const rect2 = el2.getBoundingClientRect();
    
    // Add some padding for easier collision detection
    const padding = 20;
    
    return !(rect1.right < rect2.left + padding || 
             rect1.left + padding > rect2.right || 
             rect1.bottom < rect2.top + padding || 
             rect1.top + padding > rect2.bottom);
  };

  // Swap animations between sprites
  const swapAnimations = (sprite1, sprite2) => {
    console.log(`Collision detected! Swapping animations between ${sprite1} and ${sprite2}`);
    
    // Set collision visual feedback
    setCollisionDetected(true);
    setCollisionInfo(`${sprite1} and ${sprite2} collided! Animations swapped.`);
    
    // Clear collision feedback after 2 seconds
    setTimeout(() => {
      setCollisionDetected(false);
      setCollisionInfo("");
    }, 2000);
    
    // Get the current lists for both sprites
    const list1 = area_list.midAreaLists.find(list => list.id.includes(sprite1));
    const list2 = area_list.midAreaLists.find(list => list.id.includes(sprite2));
    
    if (list1 && list2) {
      // Swap the components arrays
      const tempComps = [...list1.comps];
      list1.comps = [...list2.comps];
      list2.comps = tempComps;
      
      // Trigger a visual update
      const event = new CustomEvent('animationSwap', {
        detail: { sprite1, sprite2, newList1: list1.comps, newList2: list2.comps }
      });
      window.dispatchEvent(event);
    }
  };

  // Check for collisions and swap animations
  useEffect(() => {
    if (isPlaying) {
      const interval = setInterval(() => {
        const sprites = character.characters;
        for (let i = 0; i < sprites.length; i++) {
          for (let j = i + 1; j < sprites.length; j++) {
            if (checkCollision(sprites[i].id, sprites[j].id)) {
              swapAnimations(sprites[i].id, sprites[j].id);
            }
          }
        }
      }, 500); // Check every 500ms to avoid too frequent swaps
      
      return () => clearInterval(interval);
    }
  }, [isPlaying, character.characters, area_list]);

  // Continuous collision detection for visual feedback (even when not playing)
  useEffect(() => {
    const interval = setInterval(() => {
      const sprites = character.characters;
      let collisionFound = false;
      
      for (let i = 0; i < sprites.length; i++) {
        for (let j = i + 1; j < sprites.length; j++) {
          if (checkCollision(sprites[i].id, sprites[j].id)) {
            collisionFound = true;
            break;
          }
        }
        if (collisionFound) break;
      }
      
      // Update collision state for visual feedback
      if (collisionFound && !collisionDetected) {
        setCollisionDetected(true);
        setCollisionInfo("Sprites are colliding! Drag them apart or start playing to swap animations.");
      } else if (!collisionFound && collisionDetected) {
        setCollisionDetected(false);
        setCollisionInfo("");
      }
    }, 200);
    
    return () => clearInterval(interval);
  }, [character.characters, collisionDetected]);

  function dragMouseDown(e, id) {
    elmnt = document.getElementById(id);
    e = e || window.event;
    e.preventDefault();
    pos3 = e.clientX;
    pos4 = e.clientY;
    document.onmouseup = closeDragElement;
    document.onmousemove = elementDrag;
  }

  function elementDrag(e) {
    e = e || window.event;
    e.preventDefault();
    pos1 = pos3 - e.clientX;
    pos2 = pos4 - e.clientY;
    pos3 = e.clientX;
    pos4 = e.clientY;
    elmnt.style.top = elmnt.offsetTop - pos2 + "px";
    elmnt.style.left = elmnt.offsetLeft - pos1 + "px";
  }

  function closeDragElement() {
    document.onmouseup = null;
    document.onmousemove = null;
  }

  // Handle changing active character
  const handleChange = (e) => {
    setActive(e.target.value);
    set_active(e.target.value);
  };

  // Play all animations
  const playAllAnimations = () => {
    setIsPlaying(true);
    
    // Trigger all Run buttons in MidArea to execute animation sequences
    area_list.midAreaLists.forEach((list) => {
      if (list.comps && list.comps.length > 0) {
        // Find the Run button for this list and click it
        const runButton = document.querySelector(`button[onclick*="${list.id}"]`);
        if (runButton) {
          runButton.click();
        } else {
          // Alternative: look for Run button by text content
          const runButtons = document.querySelectorAll('button');
          runButtons.forEach(button => {
            if (button.textContent.includes('Run') && button.closest(`[class*="${list.id}"]`)) {
              button.click();
            }
          });
        }
      }
    });
    
    // Also trigger individual component execution for better control
    setTimeout(() => {
      area_list.midAreaLists.forEach((list) => {
        if (list.comps && list.comps.length > 0) {
          executeAnimationSequence(list.comps, list.id);
        }
      });
    }, 100); // Small delay to ensure MidArea is ready
  };

  // Execute animation sequence for a specific list
  const executeAnimationSequence = (components, listId) => {
    if (!components || components.length === 0) return;
    
    let i = 0;
    
    const executeNext = () => {
      if (i >= components.length || !isPlaying || window.stopAllAnimations) return;
      
      const component = components[i];
      const componentId = `comp${component}-${listId}-${i}`;
      
      // Find and click the component
      const componentElement = document.getElementById(componentId);
      if (componentElement) {
        // Trigger click event
        const clickEvent = new MouseEvent('click', {
          bubbles: true,
          cancelable: true,
          view: window
        });
        componentElement.dispatchEvent(clickEvent);
      }
      
      i++;
      
      // Continue with next component after a delay
      if (i < components.length && isPlaying && !window.stopAllAnimations) {
        setTimeout(executeNext, 2000); // 2 second delay between components (matching MidArea)
      }
    };
    
    // Start execution
    executeNext();
  };

  // Stop all animations
  const stopAllAnimations = () => {
    setIsPlaying(false);
    
    // Clear any running timeouts by setting a flag
    window.stopAllAnimations = true;
    
    // Reset the flag after a short delay
    setTimeout(() => {
      window.stopAllAnimations = false;
    }, 100);
  };

  return (
    <div
      className="w-full flex-none h-full overflow-y-auto p-3"
      id="preview_area"
    >
      <div className="flex justify-between mb-10">
        <div className="font-bold mb-5 text-center border border-2 rounded text-white bg-pink-400 p-2 w-auto">
          Preview Area
        </div>
        
        <div className="flex gap-2">
          <FormControl className={classes.formControl}>
            <InputLabel shrink id="demo-simple-select-placeholder-label-label">
              Active Sprite
            </InputLabel>
            <Select
              labelId="demo-simple-select-placeholder-label-label"
              id="demo-simple-select-placeholder-label"
              value={active}
              onChange={(e) => handleChange(e)}
              displayEmpty
              className={classes.selectEmpty}
            >
              {character.characters.map((x, i) => {
                const first = x.id.charAt(0).toUpperCase();
                const name = first + x.id.substr(1);
                return (
                  <MenuItem key={i} value={x.id}>
                    {name}
                  </MenuItem>
                );
              })}
            </Select>
          </FormControl>

          <Button
            variant="contained"
            color="primary"
            className={classes.button}
            startIcon={<AddCircleIcon />}
            onClick={() => add_character()}
          >
            Add Sprite
          </Button>

          <Button
            variant="contained"
            color="secondary"
            className={classes.button}
            startIcon={isPlaying ? <StopIcon /> : <PlayArrowIcon />}
            onClick={isPlaying ? stopAllAnimations : playAllAnimations}
          >
            {isPlaying ? "Stop" : "Play All"}
          </Button>
        </div>
      </div>
      
      <div className="relative h-96 bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg">
        <div className="absolute top-2 left-2 text-sm text-gray-500">
          Drag sprites around and watch them collide!
        </div>
        
        {/* Collision Detection Feedback */}
        {collisionDetected && (
          <div className="absolute top-2 right-2 bg-red-500 text-white px-3 py-2 rounded-lg shadow-lg z-10 animate-pulse">
            <div className="text-sm font-bold">💥 COLLISION!</div>
            <div className="text-xs">{collisionInfo}</div>
          </div>
        )}
        
        {/* Animation Status Indicator */}
        {isPlaying && (
          <div className="absolute top-2 left-2 bg-green-500 text-white px-3 py-2 rounded-lg shadow-lg z-10 animate-pulse">
            <div className="text-sm font-bold">▶️ PLAYING</div>
            <div className="text-xs">All animations are running</div>
          </div>
        )}
        {character.characters.map((x, i) => {
          return (
            <div
              id={`${x.id}-${i}`}
              key={i}
              className={`absolute cursor-move`}
              style={{
                left: `${50 + i * 100}px`,
                top: `${100 + i * 50}px`,
              }}
              onMouseDown={(e) => dragMouseDown(e, `${x.id}-${i}`)}
            >
              <div id={`${x.id}-div`} className="character">
                <div
                  className="hidden border-2 p-2 ml-3 mb-2 w-auto whitespace-nowrap bg-yellow-200 rounded"
                  id={x.id + "-message-box"}
                ></div>
                <div
                  className="hidden rounded-full border-2 w-4 left-1/2 h-4 ml-3 mb-2 whitespace-nowrap bg-yellow-200"
                  id={x.id + "-message-box1"}
                ></div>
                <CatSprite charac_id={x.id} />
                <div className="text-xs text-center mt-1 font-semibold">
                  {x.id}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// mapping state to props
const mapStateToProps = (state) => {
  return {
    character: state.character,
    area_list: state.list,
  };
};

// mapping functions to components
const mapDispatchToProps = (dispatch) => {
  return {
    add_character: () => dispatch(addCharacter()),
    set_active: (ch_id) => dispatch(setActive(ch_id)),
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(PreviewArea);
