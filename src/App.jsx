import { useEffect, useRef, useReducer } from 'react';

const initialState = {
  data: [],
  isLoading: false,
  isError: false,
  searchTerm: 'react',
};

function storiesReducer(state, action) {
  switch (action.type) {
    case 'FETCH_INIT':
      return { ...state, isLoading: true, isError: false };
    case 'FETCH_SUCCESS':
      return { ...state, isLoading: false, data: action.payload };
    case 'FETCH_FAILURE':
      return { ...state, isLoading: false, isError: true };
    case 'REMOVE_ITEM':
      return {
        ...state,
        data: state.data.filter((item) => item.objectID !== action.payload),
      };
    case 'SET_SEARCH_TERM':
      return { ...state, searchTerm: action.payload };
    default:
      throw new Error();
  }
}

function App() {
  const inputRef = useRef(null);
  const [state, dispatch] = useReducer(storiesReducer, initialState);

  useEffect(() => {
    const fetchStories = async () => {
      dispatch({ type: 'FETCH_INIT' });

      try {
        const response = await fetch(
          `https://hn.algolia.com/api/v1/search?query=${state.searchTerm}`
        );
        const result = await response.json();

        dispatch({ type: 'FETCH_SUCCESS', payload: result.hits });
      } catch (error) {
        dispatch({ type: 'FETCH_FAILURE' });
      }
    };

    fetchStories();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    dispatch({ type: 'FETCH_INIT' });

    try {
      const response = await fetch(
        `https://hn.algolia.com/api/v1/search?query=${state.searchTerm}`
      );
      const result = await response.json();

      dispatch({ type: 'FETCH_SUCCESS', payload: result.hits });
    } catch (error) {
      dispatch({ type: 'FETCH_FAILURE' });
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial' }}>
      <h1>My Articles</h1>

      <form onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          type="text"
          value={state.searchTerm}
          onChange={(event) =>
            dispatch({ type: 'SET_SEARCH_TERM', payload: event.target.value })
          }
          placeholder="Search articles"
        />

        <button
          type="button"
          onClick={() => inputRef.current.focus()}
          style={{ marginLeft: '10px' }}
        >
          Focus Input
        </button>

        <button type="submit" style={{ marginLeft: '10px' }}>
          Search
        </button>
      </form>

      {state.isError && <p>Something went wrong ...</p>}

      {state.isLoading ? (
        <p>Loading ...</p>
      ) : (
        <ul>
          {state.data.map((item) => (
            <li key={item.objectID} style={{ marginBottom: '10px' }}>
              <span>{item.title || 'No title available'}</span>
              <button
                onClick={() =>
                  dispatch({ type: 'REMOVE_ITEM', payload: item.objectID })
                }
                style={{ marginLeft: '10px' }}
              >
                Dismiss
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;