import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, RotateCcw, PlusCircle, Network, ChevronRight, ChevronLeft, Trash2, MapPin, Download, MousePointer2, Move, Eraser, BookOpen, X, List, Palette, Calculator, Coins, Table, Binary, TrendingUp, Info, Waves } from 'lucide-react';

// --- Shared Constants ---
const COLORS = {
  active: 'bg-blue-600 text-white',
  inactive: 'bg-white text-slate-600 hover:bg-slate-50',
  visited: '#22c55e',
  processing: '#f97316',
  defaultNode: '#ffffff',
  defaultEdge: '#cbd5e1'
};

// --- ALGORITHM EXPLANATIONS ---
const EXPLANATIONS = {
  'BFS': {
    title: 'BFS - חיפוש לרוחב',
    content: `BFS(G, s)
1.  לכל צומת u ב-G.V - {s}:
    u.color = WHITE, u.d = ∞, u.π = NIL
2.  s.color = GRAY, s.d = 0, s.π = NIL
3.  Q = ∅; ENQUEUE(Q, s)
4.  כל עוד Q ≠ ∅:
5.    u = DEQUEUE(Q)
6.    לכל v ב-G.Adj[u]:
7.       אם v.color == WHITE:
8.          v.color = GRAY
9.          v.d = u.d + 1
10.         v.π = u
11.         ENQUEUE(Q, v)
12.   u.color = BLACK

סיבוכיות: O(V + E)`
  },
  'DFS': {
    title: 'DFS - חיפוש לעומק',
    content: `DFS(G)
1.  לכל צומת u ב-G.V:
    u.color = WHITE, u.π = NIL
2.  time = 0
3.  לכל צומת u ב-G.V:
    אם u.color == WHITE:
       DFS-VISIT(G, u)

DFS-VISIT(G, u)
1.  time = time + 1
2.  u.d = time
3.  u.color = GRAY
4.  לכל v ב-G.Adj[u]:
5.     אם v.color == WHITE:
6.        v.π = u
7.        DFS-VISIT(G, v)
8.  u.color = BLACK
9.  time = time + 1
10. u.f = time

סיבוכיות: O(V + E)`
  },
  'TopologicalSort': {
    title: 'מיון טופולוגי',
    content: `TOPOLOGICAL-SORT(G)
1.  הרץ DFS(G) כדי לחשב את זמני הסיום v.f לכל צומת.
2.  כאשר צומת מסיים (נצבע בשחור), הוסף אותו לראש הרשימה המקושרת.
3.  החזר את הרשימה.

תנאי: הגרף חייב להיות מכוון וללא מעגלים (DAG).
סיבוכיות: O(V + E)`
  },
  'Prim': {
    title: 'Prim - עץ פורש מינימלי',
    content: `MST-PRIM(G, w, r)
1.  לכל u ב-G.V:
    u.key = ∞, u.π = NIL
2.  r.key = 0
3.  Q = G.V (ערימת מינימום לפי key)
4.  כל עוד Q ≠ ∅:
5.     u = EXTRACT-MIN(Q)
6.     לכל v ב-G.Adj[u]:
7.        אם v ∈ Q וגם w(u,v) < v.key:
8.          v.π = u
9.          v.key = w(u,v)

סיבוכיות: O(E log V)`
  },
  'Kruskal': {
    title: 'Kruskal - עץ פורש מינימלי',
    content: `MST-KRUSKAL(G, w)
1.  A = ∅
2.  לכל צומת v ב-G.V: MAKE-SET(v)
3.  מיין את הקשתות E לפי משקל w מהקל לכבד
4.  לכל קשת (u, v) ב-E (לפי הסדר):
5.     אם FIND-SET(u) ≠ FIND-SET(v):
6.        A = A ∪ {(u, v)}
7.        UNION(u, v)
8.  החזר A

סיבוכיות: O(E log E)`
  },
  'Dijkstra': {
    title: 'Dijkstra - מסלול קצר ביותר',
    content: `DIJKSTRA(G, w, s)
1.  INITIALIZE-SINGLE-SOURCE(G, s)
    (לכל v: v.d=∞, v.π=NIL; s.d=0)
2.  S = ∅
3.  Q = G.V (ערימת מינימום לפי d)
4.  כל עוד Q ≠ ∅:
5.     u = EXTRACT-MIN(Q)
6.     S = S ∪ {u}
7.     לכל v ב-G.Adj[u]:
8.        RELAX(u, v, w)

RELAX(u, v, w)
1.  אם v.d > u.d + w(u,v):
2.     v.d = u.d + w(u,v)
3.     v.π = u

סיבוכיות: O(E log V) (עם ערימה בינארית)`
  },
  'BellmanFord': {
    title: 'Bellman-Ford - מסלול קצר (משקלים שליליים)',
    content: `BELLMAN-FORD(G, w, s)
1.  INITIALIZE-SINGLE-SOURCE(G, s)
2.  למשך |V|-1 פעמים:
3.     לכל קשת (u, v) ב-G.E:
4.        RELAX(u, v, w)
5.  לכל קשת (u, v) ב-G.E:
6.     אם v.d > u.d + w(u,v):
7.        החזר FALSE (יש מעגל שלילי)
8.  החזר TRUE

סיבוכיות: O(VE)`
  },
  'MaxFlow': {
    title: 'Edmonds-Karp - זרימה מקסימלית',
    content: `EDMONDS-KARP(G, s, t)
1.  לכל קשת (u,v) ב-E: (u,v).f = 0
2.  כל עוד קיים מסלול p מ-s ל-t ברשת השיורית Gf (חיפוש BFS):
3.     cf(p) = המינימום של הקיבול השיורי לאורך p
4.     לכל קשת (u,v) ב-p:
5.        אם (u,v) ∈ E:
6.           (u,v).f = (u,v).f + cf(p)
7.        אחרת (קשת שיורית):
8.           (v,u).f = (v,u).f - cf(p)

סיבוכיות: O(VE²)`
  },
  'MinCut': {
    title: 'Min-Cut - חתך מינימלי',
    content: `מציאת חתך מינימלי (S, T):
1.  הרץ אלגוריתם זרימה מקסימלית (כגון Edmonds-Karp) לחישוב זרימה f*.
2.  בגרף השיורי הסופי Gf, הרץ BFS (או DFS) מצומת המקור s.
3.  הגדר את S = {v | קיים מסלול מ-s ל-v בגרף השיורי}.
    (כלומר, צמתים שניתן להגיע אליהם דרך קשתות שאינן רוויות לגמרי).
4.  הגדר את T = V - S.
5.  החתך המינימלי הוא אוסף הקשתות המקוריות (u, v) כך ש:
    u ∈ S וגם v ∈ T.

משפט: ערך הזרימה המקסימלית = קיבולת החתך המינימלי.`
  },
  'Huffman': {
    title: 'Huffman Coding',
    content: `HUFFMAN(C)
1.  n = |C|
2.  Q = C (ערימת מינימום לפי שכיחות)
3.  עבור i מ-1 עד n-1:
4.     הקצה צומת חדש z
5.     x = EXTRACT-MIN(Q)
6.     y = EXTRACT-MIN(Q)
7.     z.left = x
8.     z.right = y
9.     z.freq = x.freq + y.freq
10.    INSERT(Q, z)
11. החזר את EXTRACT-MIN(Q) (השורש)

סיבוכיות: O(n log n)`
  },
  'Knapsack': {
    title: '0/1 Knapsack Problem',
    content: `KNAPSACK-DP(v, w, n, W)
1.  אתחל מטריצה c[0..n, 0..W]
2.  לכל i מ-0 עד n: c[i,0] = 0
3.  לכל w מ-0 עד W: c[0,w] = 0
4.  עבור i מ-1 עד n:
5.     עבור w מ-1 עד W:
6.        אם w[i] <= w:
7.           c[i,w] = max(v[i] + c[i-1, w-w[i]], c[i-1, w])
8.        אחרת:
9.           c[i,w] = c[i-1, w]
10. החזר c[n,W]

סיבוכיות: O(nW)`
  },
  'MatrixChain': {
    title: 'Matrix Chain Multiplication',
    content: `MATRIX-CHAIN-ORDER(p)
1.  n = p.length - 1
2.  לכל i מ-1 עד n: m[i,i] = 0
3.  עבור l מ-2 עד n (אורך השרשרת):
4.     עבור i מ-1 עד n-l+1:
5.        j = i + l - 1
6.        m[i,j] = ∞
7.        עבור k מ-i עד j-1:
8.           q = m[i,k] + m[k+1,j] + p[i-1]p[k]p[j]
9.           אם q < m[i,j]:
10.             m[i,j] = q
11.             s[i,j] = k
12. החזר m, s

סיבוכיות: O(n³)`
  }
};

// --- 1. GRAPH VISUALIZER (Generic for both General Graphs & Flow) ---
const GraphVisualizer = ({ category = 'general' }) => {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [mode, setMode] = useState('addNode'); 
  const [selectedNode, setSelectedNode] = useState(null); 
  const [draggingNode, setDraggingNode] = useState(null); 
  const [edgeWeight, setEdgeWeight] = useState(10);
  const [showCheatSheet, setShowCheatSheet] = useState(false);
  const [showLegend, setShowLegend] = useState(true);
  
  const [startNodeId, setStartNodeId] = useState(null);
  const [endNodeId, setEndNodeId] = useState(null);
  const [isDirected, setIsDirected] = useState(category === 'flow');
  const [algorithm, setAlgorithm] = useState(category === 'flow' ? 'MaxFlow' : 'DFS');

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const svgRef = useRef(null);

  const [steps, setSteps] = useState([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [isAlgorithmRunning, setIsAlgorithmRunning] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [notification, setNotification] = useState("");

  // Sync category changes
  useEffect(() => {
      if (category === 'flow') {
          setIsDirected(true);
          setAlgorithm('MaxFlow');
      } else {
          setIsDirected(false);
          setAlgorithm('DFS');
      }
      resetAlgorithmState();
      setNodes([]);
      setEdges([]);
  }, [category]);

  useEffect(() => {
    let interval;
    if (isPlaying && isAlgorithmRunning && currentStepIndex < steps.length - 1) {
      interval = setInterval(() => {
        setCurrentStepIndex(prev => {
            if (prev >= steps.length - 1) { setIsPlaying(false); return prev; }
            return prev + 1;
        });
      }, 1000);
    } else {
        if (currentStepIndex >= steps.length - 1) setIsPlaying(false);
    }
    return () => clearInterval(interval);
  }, [isPlaying, isAlgorithmRunning, currentStepIndex, steps.length]);

  const loadDemoGraph = () => {
    resetAlgorithmState();
    let demoNodes = [];
    let demoEdges = [];

    if (category === 'flow') {
        // Flow Network Demo
        demoNodes = [
            { id: 0, x: 100, y: 300, label: 'S' },
            { id: 1, x: 300, y: 150, label: 'A' },
            { id: 2, x: 300, y: 450, label: 'B' },
            { id: 3, x: 500, y: 150, label: 'C' },
            { id: 4, x: 500, y: 450, label: 'D' },
            { id: 5, x: 700, y: 300, label: 'T' },
        ];
        demoEdges = [
            { source: 0, target: 1, weight: 10 },
            { source: 0, target: 2, weight: 10 },
            { source: 1, target: 2, weight: 2 },
            { source: 1, target: 3, weight: 4 },
            { source: 1, target: 4, weight: 8 },
            { source: 2, target: 4, weight: 9 },
            { source: 4, target: 3, weight: 6 },
            { source: 3, target: 5, weight: 10 },
            { source: 4, target: 5, weight: 10 },
        ];
        setStartNodeId(0);
        setEndNodeId(5);
        setIsDirected(true);
    } else {
        // General Graph Demo
        demoNodes = [
            { id: 0, x: 100, y: 300, label: 'S' },
            { id: 1, x: 300, y: 100, label: 'A' },
            { id: 2, x: 300, y: 500, label: 'B' },
            { id: 3, x: 500, y: 100, label: 'C' },
            { id: 4, x: 500, y: 500, label: 'D' },
            { id: 5, x: 700, y: 300, label: 'T' },
        ];
        demoEdges = [
            { source: 0, target: 1, weight: 10 },
            { source: 0, target: 2, weight: 5 },
            { source: 1, target: 2, weight: 2 },
            { source: 1, target: 3, weight: 1 },
            { source: 2, target: 1, weight: 3 },
            { source: 2, target: 4, weight: 9 },
            { source: 2, target: 3, weight: 2 },
            { source: 3, target: 5, weight: 4 },
            { source: 4, target: 5, weight: 6 },
            { source: 4, target: 0, weight: 7 },
        ];
        setStartNodeId(0);
        setEndNodeId(5);
        setIsDirected(false);
    }

    setNodes(demoNodes);
    setEdges(demoEdges);
    setMode('move');
    setNotification("גרף לדוגמה נטען.");
  };

  const resetAlgorithmState = () => {
    setIsAlgorithmRunning(false);
    setIsPlaying(false);
    setSteps([]);
    setCurrentStepIndex(-1);
    setNotification("");
  };

  const getEdgePath = (u, v, isBidirectional) => {
      if (!isBidirectional || !isDirected) {
          return `M ${u.x} ${u.y} L ${v.x} ${v.y}`;
      }
      const dx = v.x - u.x;
      const dy = v.y - u.y;
      const mx = (u.x + v.x) / 2;
      const my = (u.y + v.y) / 2;
      const dist = Math.sqrt(dx*dx + dy*dy) || 1;
      const perpX = -dy / dist;
      const perpY = dx / dist;
      const curveAmount = 40; 
      const cx = mx + perpX * curveAmount;
      const cy = my + perpY * curveAmount;
      return `M ${u.x} ${u.y} Q ${cx} ${cy} ${v.x} ${v.y}`;
  };

  const getLabelPos = (u, v, isBidirectional) => {
      if (!isBidirectional || !isDirected) {
          return { x: (u.x + v.x) / 2, y: (u.y + v.y) / 2 };
      }
      const dx = v.x - u.x;
      const dy = v.y - u.y;
      const dist = Math.sqrt(dx*dx + dy*dy) || 1;
      const mx = (u.x + v.x) / 2;
      const my = (u.y + v.y) / 2;
      const perpX = -dy / dist;
      const perpY = dx / dist;
      const curveAmount = 20; 
      return { x: mx + perpX * curveAmount, y: my + perpY * curveAmount };
  };

  const getSvgPoint = (e) => {
    if (svgRef.current) {
      const rect = svgRef.current.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }
    return { x: 0, y: 0 };
  };

  const handleCanvasClick = (e) => {
    if (isAlgorithmRunning || draggingNode) return;
    const { x, y } = getSvgPoint(e);
    if (mode === 'addNode') {
      const newId = nodes.length > 0 ? Math.max(...nodes.map(n => n.id)) + 1 : 0;
      const label = String.fromCharCode(65 + (nodes.length % 26)) + (nodes.length >= 26 ? Math.floor(nodes.length/26) : '');
      const newNode = { id: newId, x, y, label };
      setNodes([...nodes, newNode]);
      if (nodes.length === 0) setStartNodeId(newId);
    } else if (mode === 'addEdge' && selectedNode !== null) {
      setSelectedNode(null);
      setNotification("בניית קשת בוטלה");
    }
  };

  const handleNodeMouseDown = (e, nodeId) => {
    if (isAlgorithmRunning) return;
    if (mode === 'move') { setDraggingNode(nodeId); e.stopPropagation(); }
  };

  const handleCanvasMouseMove = (e) => {
    const { x, y } = getSvgPoint(e);
    setMousePos({ x, y });
    if (draggingNode !== null && mode === 'move') {
      setNodes(nodes.map(n => n.id === draggingNode ? { ...n, x, y } : n));
    }
  };

  const handleCanvasMouseUp = () => setDraggingNode(null);

  const handleNodeClick = (e, nodeId) => {
    e.stopPropagation();
    if (isAlgorithmRunning) return;
    if (mode === 'delete') {
      setNodes(nodes.filter(n => n.id !== nodeId));
      setEdges(edges.filter(edge => edge.source !== nodeId && edge.target !== nodeId));
      if (startNodeId === nodeId) setStartNodeId(null);
      if (endNodeId === nodeId) setEndNodeId(null);
      return;
    }
    if (mode === 'addEdge') {
      if (selectedNode === null) { setSelectedNode(nodeId); }
      else {
        if (selectedNode === nodeId) { setSelectedNode(null); return; }
        const exists = edges.some(edge => {
          if (isDirected) return edge.source === selectedNode && edge.target === nodeId;
          return (edge.source === selectedNode && edge.target === nodeId) || (edge.source === nodeId && edge.target === selectedNode);
        });
        if (!exists) {
          const weight = parseInt(edgeWeight, 10) || 1;
          setEdges([...edges, { source: selectedNode, target: nodeId, weight }]);
        }
        setSelectedNode(null);
      }
    } else if (mode === 'selectStart') { setStartNodeId(nodeId); setMode('move'); }
    else if (mode === 'selectEnd') { setEndNodeId(nodeId); setMode('move'); }
  };

  const handleEdgeClick = (e, edgeIdx) => {
    e.stopPropagation();
    if (isAlgorithmRunning) return;
    if (mode === 'delete') { const newEdges = [...edges]; newEdges.splice(edgeIdx, 1); setEdges(newEdges); }
  };

  const clearGraph = () => { resetAlgorithmState(); setNodes([]); setEdges([]); setStartNodeId(null); setEndNodeId(null); setMode('addNode'); };

  const runAlgorithm = () => {
    if (nodes.length === 0) return alert("אין צמתים");
    if (startNodeId === null || !nodes.find(n => n.id === startNodeId)) if(nodes.length>0) setStartNodeId(nodes[0].id); else return;
    resetAlgorithmState();
    
    const record = (msg, extra={}) => ({...extra, message: msg});
    let newSteps = [];

    // --- FLOW ALGORITHMS ---
    if (algorithm === 'MaxFlow' || algorithm === 'MinCut') {
        if (!isDirected) { alert("נדרש גרף מכוון"); return; }
        if (endNodeId === null) { alert("חובה לבחור צומת יעד (Sink)"); return; }
        
        const capacity = {};
        const flow = {};
        nodes.forEach(u => { capacity[u.id] = {}; flow[u.id] = {}; nodes.forEach(v => { capacity[u.id][v.id] = 0; flow[u.id][v.id] = 0; }); });
        edges.forEach(e => { capacity[e.source][e.target] = e.weight; });
        
        let maxFlow = 0;
        let path = [];

        const findAugmentingPath = () => {
            const parent = {};
            const queue = [startNodeId];
            const visited = new Set([startNodeId]);
            while (queue.length > 0) {
                const u = queue.shift();
                if (u === endNodeId) {
                    const p = [];
                    let curr = endNodeId;
                    while (curr !== startNodeId) {
                        p.unshift({from: parseInt(parent[curr]), to: curr});
                        curr = parent[curr];
                    }
                    return p;
                }
                nodes.forEach(vNode => {
                    const v = vNode.id;
                    if (!visited.has(v)) {
                        const forwardCap = capacity[u][v] - flow[u][v];
                        const backwardCap = flow[v][u];
                        if (forwardCap > 0 || backwardCap > 0) {
                            visited.add(v);
                            parent[v] = u;
                            queue.push(v);
                        }
                    }
                });
            }
            return null;
        };

        newSteps.push(record("אתחול רשת זרימה: זרימה 0 בכל הקשתות", { flow: JSON.parse(JSON.stringify(flow)), path: [], maxFlow: 0 }));

        while ((path = findAugmentingPath()) !== null) {
            let bottleneck = Infinity;
            path.forEach(({from, to}) => {
                if (capacity[from][to] > 0) bottleneck = Math.min(bottleneck, capacity[from][to] - flow[from][to]);
                else bottleneck = Math.min(bottleneck, flow[to][from]);
            });

            path.forEach(({from, to}) => {
                if (capacity[from][to] > 0) flow[from][to] += bottleneck;
                else flow[to][from] -= bottleneck;
            });
            maxFlow += bottleneck;
            
            const pathNodes = [startNodeId, ...path.map(p => p.to)];
            newSteps.push(record(`נמצא מסלול מרחיב. צוואר בקבוק: ${bottleneck}. זרימה חדשה: ${maxFlow}`, { 
                flow: JSON.parse(JSON.stringify(flow)), 
                path: pathNodes, 
                maxFlow 
            }));
        }

        if (algorithm === 'MaxFlow') {
            newSteps.push(record(`האלגוריתם הסתיים. זרימה מקסימלית: ${maxFlow}`, { flow: JSON.parse(JSON.stringify(flow)), path: [], maxFlow }));
        } else {
            newSteps.push(record("חישוב חתך מינימלי: הרצת BFS על הגרף השיורי...", { flow: JSON.parse(JSON.stringify(flow)), path: [] }));
            const S = new Set([startNodeId]);
            const queue = [startNodeId];
            while (queue.length) {
                const u = queue.shift();
                nodes.forEach(vNode => {
                    const v = vNode.id;
                    if (!S.has(v)) {
                        const forwardCap = capacity[u][v] - flow[u][v];
                        const backwardCap = flow[v][u];
                        if (forwardCap > 0 || backwardCap > 0) {
                            S.add(v);
                            queue.push(v);
                        }
                    }
                });
            }
            const cutEdges = [];
            edges.forEach(e => {
                if (S.has(e.source) && !S.has(e.target)) {
                    cutEdges.push(e);
                }
            });
            newSteps.push(record(`חתך מינימלי נמצא! קבוצת S (ירוק), קבוצת T (אדום). קשתות החתך מודגשות. קיבולת החתך: ${maxFlow}`, { 
                flow: JSON.parse(JSON.stringify(flow)), 
                path: [],
                nodeState: nodes.reduce((acc, n) => ({...acc, [n.id]: { group: S.has(n.id) ? 'S' : 'T' }}), {}),
                cutEdges: cutEdges,
                maxFlow
            }));
        }
    }
    // --- DFS ---
    else if(algorithm === 'DFS') {
       let time=0; const state={}; nodes.forEach(n=>state[n.id]={color:'WHITE',d:null,f:null,pi:null});
       const edgeT={};
       newSteps.push(record("אתחול DFS", {nodeState:JSON.parse(JSON.stringify(state)), edgeTypes:{}, stack: []}));

       // track an explicit stack snapshot for visualization
       const visit = (u, stack=[]) => {
           time++; state[u].d=time; state[u].color='GRAY';
           const stackNow = [...stack, u];
           newSteps.push(record(`גילוי ${nodes.find(n=>n.id===u).label}`, {nodeState:JSON.parse(JSON.stringify(state)), edgeTypes:{...edgeT}, current:u, stack: stackNow}));

           edges.filter(e => isDirected ? e.source===u : (e.source===u || e.target===u)).forEach(e => {
               const v = e.source===u ? e.target : e.source;
               let type = '';
               if(state[v].color==='WHITE') {
                   type='TREE'; state[v].pi=u; edgeT[`${e.source}-${e.target}`]=type; if(!isDirected) edgeT[`${e.target}-${e.source}`]=type; visit(v, stackNow);
               }
               else if(state[v].color==='GRAY') {
                   type='BACK'; edgeT[`${e.source}-${e.target}`]=type; newSteps.push(record(`קשת אחורה`, {nodeState:JSON.parse(JSON.stringify(state)), edgeTypes:{...edgeT}, current:u, stack: stackNow}));
               }
               else if(state[v].color==='BLACK') { 
                   type = state[u].d < state[v].d ? 'FORWARD' : 'CROSS'; 
                   edgeT[`${e.source}-${e.target}`]=type;
                   newSteps.push(record(`קשת ${type==='FORWARD'?'קדימה':'חוצה'}`, {nodeState:JSON.parse(JSON.stringify(state)), edgeTypes:{...edgeT}, current:u, stack: stackNow}));
               }
           });

           state[u].color='BLACK'; time++; state[u].f=time;
           const stackAfter = stackNow.slice(0, -1);
           newSteps.push(record(`סיום ${nodes.find(n=>n.id===u).label}`, {nodeState:JSON.parse(JSON.stringify(state)), edgeTypes:{...edgeT}, current:u, stack: stackAfter}));
       };
       if(startNodeId !== null) visit(startNodeId, []);
       nodes.forEach(n => { if(state[n.id].color==='WHITE') visit(n.id, []); });
    }
    // --- BFS ---
    else if (algorithm === 'BFS') {
        const state={}; const edgeT={};
        nodes.forEach(n=>state[n.id]={color:'WHITE',d:Infinity,pi:null});
        state[startNodeId].color='GRAY'; state[startNodeId].d=0;
        const q=[startNodeId];
        newSteps.push(record("אתחול BFS", {nodeState:JSON.parse(JSON.stringify(state)), queue:[...q]}));
        while(q.length>0) {
            const u = q.shift();
            newSteps.push(record(`עיבוד ${nodes.find(n=>n.id===u).label}`, {nodeState:JSON.parse(JSON.stringify(state)), queue:[...q], current:u, edgeTypes:{...edgeT}}));
            edges.filter(e => isDirected ? e.source===u : (e.source===u || e.target===u)).forEach(e => {
                const v = e.source===u ? e.target : e.source;
                if(state[v].color==='WHITE') {
                    state[v].color='GRAY'; state[v].d=state[u].d+1; state[v].pi=u;
                    edgeT[`${e.source}-${e.target}`]='TREE';
                    if(!isDirected) edgeT[`${e.target}-${e.source}`]='TREE';
                    q.push(v);
                }
            });
            state[u].color='BLACK';
            newSteps.push(record(`סיום ${nodes.find(n=>n.id===u).label}`, {nodeState:JSON.parse(JSON.stringify(state)), queue:[...q], current:u, edgeTypes:{...edgeT}}));
        }
    }
    else if (algorithm === 'Dijkstra') {
        const dist = {};
        const prev = {};
        const visited = new Set();
        nodes.forEach(n => { dist[n.id] = Infinity; prev[n.id] = null; });
        dist[startNodeId] = 0;
        newSteps.push(record('אתחול Dijkstra', { nodeState: JSON.parse(JSON.stringify(Object.fromEntries(nodes.map(n => [n.id, { d: dist[n.id], pi: prev[n.id] }]))) ) }));

        while (visited.size < nodes.length) {
            let u = null;
            let best = Infinity;
            nodes.forEach(n => { if (!visited.has(n.id) && dist[n.id] < best) { best = dist[n.id]; u = n.id; } });
            if (u === null) break;
            visited.add(u);
            newSteps.push(record(`בחר צומת לעיבוד: ${nodes.find(n=>n.id===u).label}`, { nodeState: JSON.parse(JSON.stringify(Object.fromEntries(nodes.map(n => [n.id, { d: dist[n.id], pi: prev[n.id] }]))) ), current: u }));

            edges.filter(e => isDirected ? e.source === u : (e.source === u || e.target === u)).forEach(e => {
                const v = e.source === u ? e.target : e.source;
                const alt = dist[u] + (parseFloat(e.weight) || 1);
                if (alt < dist[v]) {
                    dist[v] = alt;
                    prev[v] = u;
                    newSteps.push(record(`הרפית משקל דרך ${nodes.find(n=>n.id===u).label} -> ${nodes.find(n=>n.id===v).label}: d[${nodes.find(n=>n.id===v).label}] = ${alt}`, { nodeState: JSON.parse(JSON.stringify(Object.fromEntries(nodes.map(n => [n.id, { d: dist[n.id], pi: prev[n.id] }]))) ), edgeTypes: { [`${e.source}-${e.target}`]: 'RELAX' }, current: u }));
                }
            });
        }

        newSteps.push(record('Dijkstra הסתיים', { nodeState: JSON.parse(JSON.stringify(Object.fromEntries(nodes.map(n => [n.id, { d: dist[n.id], pi: prev[n.id] }]))) ) }));
    }
    else if (algorithm === 'BellmanFord') {
        const dist = {}; const prev = {};
        nodes.forEach(n => { dist[n.id] = Infinity; prev[n.id] = null; });
        dist[startNodeId] = 0;
        newSteps.push(record('אתחול Bellman-Ford', { nodeState: JSON.parse(JSON.stringify(Object.fromEntries(nodes.map(n => [n.id, { d: dist[n.id], pi: prev[n.id] }]))) ) }));

        const V = nodes.length;
        for (let i = 1; i <= V - 1; i++) {
            let updated = false;
            newSteps.push(record(`מעבר מספר ${i}`, { nodeState: JSON.parse(JSON.stringify(Object.fromEntries(nodes.map(n => [n.id, { d: dist[n.id], pi: prev[n.id] }]))) ) }));
            edges.forEach(e => {
                const u = e.source; const v = e.target; const w = parseFloat(e.weight) || 1;
                if (dist[u] !== Infinity && dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                    prev[v] = u;
                    updated = true;
                    newSteps.push(record(`הרפית: ${nodes.find(n=>n.id===u).label} -> ${nodes.find(n=>n.id===v).label} שודרג d[${nodes.find(n=>n.id===v).label}] = ${dist[v]}`, { nodeState: JSON.parse(JSON.stringify(Object.fromEntries(nodes.map(n => [n.id, { d: dist[n.id], pi: prev[n.id] }]))) ), edgeTypes: { [`${u}-${v}`]: 'RELAX' }, current: u }));
                }
            });
            if (!updated) break;
        }

        // check for negative cycles
        let negCycle = false;
        edges.forEach(e => {
            const u = e.source; const v = e.target; const w = parseFloat(e.weight) || 1;
            if (dist[u] !== Infinity && dist[u] + w < dist[v]) negCycle = true;
        });
        if (negCycle) newSteps.push(record('נמצא מעגל שלילי - האלגוריתם מדווח ככושל')); else newSteps.push(record('Bellman-Ford הסתיים בהצלחה', { nodeState: JSON.parse(JSON.stringify(Object.fromEntries(nodes.map(n => [n.id, { d: dist[n.id], pi: prev[n.id] }]))) ) }));
    }
    else if (algorithm === 'Prim') {
        const key = {}; const inMST = {}; const pi = {};
        nodes.forEach(n => { key[n.id] = Infinity; inMST[n.id] = false; pi[n.id] = null; });
        const start = startNodeId !== null ? startNodeId : (nodes[0] && nodes[0].id);
        key[start] = 0;
        newSteps.push(record('אתחול Prim', { nodeState: JSON.parse(JSON.stringify(Object.fromEntries(nodes.map(n => [n.id, { key: key[n.id], pi: pi[n.id] }]))) ) }));

        for (let i = 0; i < nodes.length; i++) {
            let u = null; let best = Infinity;
            nodes.forEach(n => { if (!inMST[n.id] && key[n.id] < best) { best = key[n.id]; u = n.id; } });
            if (u === null) break;
            inMST[u] = true;
            newSteps.push(record(`בחר צומת ל-MST: ${nodes.find(n=>n.id===u).label}`, { nodeState: JSON.parse(JSON.stringify(Object.fromEntries(nodes.map(n => [n.id, { key: key[n.id], pi: pi[n.id] }]))) ), current: u }));

            edges.filter(e => e.source === u || e.target === u).forEach(e => {
                const v = e.source === u ? e.target : e.source;
                if (!inMST[v] && parseFloat(e.weight) < key[v]) {
                    key[v] = parseFloat(e.weight);
                    pi[v] = u;
                    newSteps.push(record(`עדכון מפתח של ${nodes.find(n=>n.id===v).label} דרך ${nodes.find(n=>n.id===u).label}: key=${key[v]}`, { nodeState: JSON.parse(JSON.stringify(Object.fromEntries(nodes.map(n => [n.id, { key: key[n.id], pi: pi[n.id] }]))) ), edgeTypes: { [`${e.source}-${e.target}`]: 'MST' }, current: u }));
                }
            });
        }

        newSteps.push(record('Prim הסתיים', { nodeState: JSON.parse(JSON.stringify(Object.fromEntries(nodes.map(n => [n.id, { key: key[n.id], pi: pi[n.id] }]))) ) }));
    }
    else if (algorithm === 'Kruskal') {
        // DSU by node id
        const parent = {}; const rank = {};
        nodes.forEach(n => { parent[n.id] = n.id; rank[n.id] = 0; });
        const find = (x) => { if (parent[x] !== x) parent[x] = find(parent[x]); return parent[x]; };
        const union = (a, b) => {
            a = find(a); b = find(b); if (a === b) return false; if (rank[a] < rank[b]) parent[a] = b; else if (rank[b] < rank[a]) parent[b] = a; else { parent[b] = a; rank[a]++; } return true;
        };

        const sorted = [...edges].sort((a,b) => (parseFloat(a.weight) || 0) - (parseFloat(b.weight) || 0));
        newSteps.push(record('אתחול Kruskal - מיין קשתות לפי משקל', { edgesOrder: sorted.map(e => ({ s: e.source, t: e.target, w: e.weight })) }));
        const mst = [];
        sorted.forEach(e => {
            newSteps.push(record(`שקל קשת ${nodes.find(n=>n.id===e.source).label} - ${nodes.find(n=>n.id===e.target).label} (w=${e.weight})`, { edgeTypes: { [`${e.source}-${e.target}`]: 'CHECK' } }));
            if (find(e.source) !== find(e.target)) {
                union(e.source, e.target);
                mst.push(e);
                newSteps.push(record(`הוספת קשת ל-MST`, { edgeTypes: { [`${e.source}-${e.target}`]: 'MST' }, mst: mst.slice() }));
            } else {
                newSteps.push(record('דחיית קשת - יוצרת מחזור'));
            }
        });
        newSteps.push(record('Kruskal הסתיים', { mst }));
    }
    else if (algorithm === 'TopologicalSort') {
        const order = [];
        const state = {};
        nodes.forEach(n => state[n.id] = 'WHITE');
        const edgeT = {};
        newSteps.push(record('אתחול מיון טופולוגי (DFS)', { nodeState: JSON.parse(JSON.stringify(Object.fromEntries(nodes.map(n => [n.id, { color: 'WHITE' }]))) ) }));

        const visit = (u) => {
            state[u] = 'GRAY';
            newSteps.push(record(`גילוי ${nodes.find(n=>n.id===u).label}`, { nodeState: JSON.parse(JSON.stringify(Object.fromEntries(nodes.map(n => [n.id, { color: state[n.id] }]))) ), current: u }));
            edges.filter(e => e.source === u).forEach(e => {
                const v = e.target;
                if (state[v] === 'WHITE') { edgeT[`${e.source}-${e.target}`] = 'TREE'; visit(v); }
            });
            state[u] = 'BLACK';
            order.unshift(u);
            newSteps.push(record(`סיום ${nodes.find(n=>n.id===u).label}`, { nodeState: JSON.parse(JSON.stringify(Object.fromEntries(nodes.map(n => [n.id, { color: state[n.id] }]))) ), order: order.slice() }));
        };

        nodes.forEach(n => { if (state[n.id] === 'WHITE') visit(n.id); });
        newSteps.push(record('מיון טופולוגי הושלם', { order }));
    }
    else {
        newSteps.push(record("הדמיה עבור אלגוריתם זה קיימת בגרסה המלאה (קוצרה כאן לחסכון במקום)"));
    }
    
    setSteps(newSteps);
    setIsAlgorithmRunning(true);
    setCurrentStepIndex(0);
    setMode('move');
  };

  const currentStepData = currentStepIndex >= 0 ? steps[currentStepIndex] : null;
  const sourceNodeForLine = selectedNode !== null ? nodes.find(n => n.id === selectedNode) : null;

  return (
    <div className="flex flex-col h-full bg-slate-50 text-slate-800" dir="rtl">
        <div className="flex items-center justify-between bg-white border-b p-4 shadow-sm z-20">
            <div className="flex gap-4 items-center">
                <h1 className="text-xl font-bold text-slate-700 flex items-center gap-2">
                    {category === 'flow' ? <Waves className="text-purple-600"/> : <Network className="text-blue-600" />}
                    {category === 'flow' ? 'רשתות זרימה' : 'אלגוריתמים בגרפים'}
                </h1>
                <select value={algorithm} onChange={(e)=>{setAlgorithm(e.target.value); resetAlgorithmState();}} className="bg-slate-100 border border-slate-300 rounded px-3 py-1 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500">
                    {category === 'flow' ? (
                        <>
                            <option value="MaxFlow">Max Flow (Edmonds-Karp)</option>
                            <option value="MinCut">Min-Cut (חתך מינימלי)</option>
                        </>
                    ) : (
                        Object.keys(EXPLANATIONS).filter(k=>!['Huffman','Knapsack','MatrixChain', 'MaxFlow', 'MinCut'].includes(k)).map(k=><option key={k} value={k}>{EXPLANATIONS[k].title}</option>)
                    )}
                </select>
                
                <div className="h-6 w-px bg-slate-300 mx-2"></div>

                <div className="flex items-center gap-4 text-sm">
                    {category === 'general' ? (
                        <label className="flex items-center gap-2 cursor-pointer bg-slate-50 px-2 py-1 rounded border border-slate-200 hover:bg-slate-100">
                            <input type="checkbox" checked={isDirected} onChange={(e)=>{setIsDirected(e.target.checked); resetAlgorithmState();}} className="w-4 h-4 text-blue-600 rounded" disabled={isAlgorithmRunning} />
                            <span>גרף מכוון</span>
                        </label>
                    ) : (
                        <span className="text-slate-400 text-xs font-bold bg-slate-100 px-2 py-1 rounded">גרף מכוון (קבוע)</span>
                    )}
                    
                    <button onClick={() => setShowCheatSheet(true)} className="flex items-center gap-2 text-blue-600 bg-blue-50 px-3 py-1 rounded border border-blue-200 hover:bg-blue-100 font-bold transition-colors">
                        <BookOpen size={16} /> הסבר מורחב
                    </button>
                </div>
            </div>
        </div>

        <div className="flex flex-1 overflow-hidden relative">
            <aside className="w-72 bg-white border-l border-slate-200 p-4 flex flex-col gap-4 overflow-y-auto z-10 shadow-lg">
                <button onClick={loadDemoGraph} className="w-full flex items-center justify-center gap-2 px-3 py-3 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 transition-colors font-bold text-sm shadow-sm">
                    <Download size={18} /> טען גרף לדוגמה
                </button>

                <div className="space-y-1">
                    <h3 className="text-xs font-bold text-slate-400 uppercase mb-2">כלים</h3>
                    <div className="grid grid-cols-2 gap-2">
                        <button onClick={()=>{setMode('move'); setSelectedNode(null);}} className={`flex flex-col items-center p-3 rounded-lg border transition-all ${mode==='move'?'bg-slate-800 text-white border-slate-800 shadow-md':'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`} disabled={isAlgorithmRunning}>
                            <Move size={20} className="mb-1"/>
                            <span className="text-xs font-bold">הזז</span>
                        </button>
                        <button onClick={()=>{setMode('addNode'); setSelectedNode(null);}} className={`flex flex-col items-center p-3 rounded-lg border transition-all ${mode==='addNode'?'bg-blue-600 text-white border-blue-600 shadow-md':'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`} disabled={isAlgorithmRunning}>
                            <PlusCircle size={20} className="mb-1"/>
                            <span className="text-xs font-bold">צומת</span>
                        </button>
                        <button onClick={()=>{setMode('addEdge'); setSelectedNode(null);}} className={`flex flex-col items-center p-3 rounded-lg border transition-all ${mode==='addEdge'?'bg-blue-600 text-white border-blue-600 shadow-md':'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`} disabled={isAlgorithmRunning}>
                            <Network size={20} className="mb-1"/>
                            <span className="text-xs font-bold">קשת</span>
                        </button>
                        <button onClick={()=>{setMode('delete'); setSelectedNode(null);}} className={`flex flex-col items-center p-3 rounded-lg border transition-all ${mode==='delete'?'bg-red-600 text-white border-red-600 shadow-md':'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`} disabled={isAlgorithmRunning}>
                            <Eraser size={20} className="mb-1"/>
                            <span className="text-xs font-bold">מחק</span>
                        </button>
                    </div>
                </div>

                {mode==='addEdge' && (
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 animate-in fade-in slide-in-from-top-2">
                        <label className="text-xs font-bold text-slate-500 mb-1 block">{category === 'flow' ? 'קיבולת קשת:' : 'משקל קשת:'}</label>
                        <input type="number" value={edgeWeight} onChange={(e)=>setEdgeWeight(e.target.value)} className="w-full border border-slate-300 rounded px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 outline-none" placeholder="10"/>
                    </div>
                )}

                <div className="space-y-2">
                    <button onClick={()=>{setMode('selectStart');}} className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${mode==='selectStart' ? 'bg-purple-100 text-purple-800 border-purple-300 ring-1 ring-purple-300' : 'bg-white hover:bg-slate-50 border-slate-200'}`}>
                        <div className="flex items-center gap-2"><Play size={16}/> {category === 'flow' ? 'מקור (Source)' : 'נקודת התחלה'}</div>
                        {startNodeId!==null && <span className="bg-purple-200 text-purple-800 text-[10px] px-1.5 py-0.5 rounded-full font-bold">נבחר</span>}
                    </button>
                    {(category === 'flow' || ['Dijkstra','BellmanFord'].includes(algorithm)) && (
                        <button onClick={()=>{setMode('selectEnd');}} className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${mode==='selectEnd' ? 'bg-red-100 text-red-800 border-red-300 ring-1 ring-red-300' : 'bg-white hover:bg-slate-50 border-slate-200'}`}>
                            <div className="flex items-center gap-2"><MapPin size={16}/> {category === 'flow' ? 'בור (Sink)' : 'נקודת יעד'}</div>
                            {endNodeId!==null && <span className="bg-red-200 text-red-800 text-[10px] px-1.5 py-0.5 rounded-full font-bold">נבחר</span>}
                        </button>
                    )}
                    <button onClick={clearGraph} className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 text-sm mt-1 transition-colors">
                        <Trash2 size={16} /> נקה הכל
                    </button>
                </div>

                <hr className="border-slate-100 my-1" />

                <div className="flex-1 flex flex-col">
                    <div className={`p-3 rounded-lg text-xs text-center border mb-3 min-h-[50px] flex items-center justify-center transition-colors shadow-sm ${notification ? 'bg-yellow-50 text-yellow-800 border-yellow-200' : 'bg-slate-50 text-slate-400 border-slate-200'}`}>
                        {notification || (currentStepData?.message) || "הנחיות יופיעו כאן"}
                    </div>

                    {!isAlgorithmRunning ? (
                        <button onClick={runAlgorithm} className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-lg shadow-md flex justify-center items-center gap-2 font-bold text-base transition-transform active:scale-95">
                            <Play size={20} fill="currentColor" /> הרץ אלגוריתם
                        </button>
                    ) : (
                        <div className="space-y-3">
                            <div className="flex gap-2">
                                <button onClick={()=>{setIsAlgorithmRunning(false); setCurrentStepIndex(-1); setMode('move'); setIsPlaying(false);}} className="flex-1 bg-slate-600 hover:bg-slate-700 text-white px-3 py-2 rounded-lg shadow-sm flex justify-center items-center gap-2 font-medium">
                                    <RotateCcw size={16} /> איפוס
                                </button>
                                <button onClick={()=>setIsPlaying(!isPlaying)} className={`flex-1 px-3 py-2 rounded-lg shadow-sm flex justify-center items-center gap-2 font-medium text-white transition-colors ${isPlaying?'bg-amber-500 hover:bg-amber-600':'bg-blue-500 hover:bg-blue-600'}`}>
                                    {isPlaying ? <><Pause size={16} fill="currentColor"/> השהה</> : <><Play size={16} fill="currentColor"/> נגן</>}
                                </button>
                            </div>
                            
                            <div className="flex items-center justify-between bg-slate-100 p-1 rounded-lg border border-slate-200">
                                <button onClick={()=>{setIsPlaying(false); setCurrentStepIndex(Math.max(0,currentStepIndex-1))}} className="p-2 hover:bg-white rounded shadow-sm text-slate-600 disabled:opacity-50"><ChevronRight size={20}/></button>
                                <span className="font-mono text-sm font-bold text-slate-700">{currentStepIndex + 1} / {steps.length}</span>
                                <button onClick={()=>{setIsPlaying(false); setCurrentStepIndex(Math.min(steps.length-1,currentStepIndex+1))}} className="p-2 hover:bg-white rounded shadow-sm text-slate-600 disabled:opacity-50"><ChevronLeft size={20}/></button>
                            </div>
                        </div>
                    )}
                </div>
            </aside>

            <main className="flex-1 bg-dots-pattern relative overflow-hidden cursor-crosshair">
                <svg ref={svgRef} className="w-full h-full" onClick={handleCanvasClick} onMouseMove={handleCanvasMouseMove} onMouseUp={handleCanvasMouseUp}>
                    <defs>
                        <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="28" refY="3.5" orient="auto"><polygon points="0 0, 10 3.5, 0 7" fill="#94a3b8" /></marker>
                        <marker id="arrowhead-active" markerWidth="10" markerHeight="7" refX="28" refY="3.5" orient="auto"><polygon points="0 0, 10 3.5, 0 7" fill="#f59e0b" /></marker>
                    </defs>
                    {edges.map((edge, idx) => {
                        const u = nodes.find(n=>n.id===edge.source);
                        const v = nodes.find(n=>n.id===edge.target);
                        if(!u || !v) return null;
                        
                        const isBi = edges.some(e => e.source === edge.target && e.target === edge.source);
                        const path = getEdgePath(u, v, isBi);
                        const labelPos = getLabelPos(u, v, isBi);
                        
                        let colorClass = "stroke-slate-300";
                        let strokeWidth = 2;
                        let lineStyle = "";
                        let useActiveMarker = false;

                        if (algorithm === 'MinCut' && currentStepData && currentStepData.cutEdges) {
                            if (currentStepData.cutEdges.some(e => e.source === edge.source && e.target === edge.target)) {
                                colorClass = "stroke-red-600";
                                strokeWidth = 4;
                                lineStyle = "10,5";
                                useActiveMarker = true;
                            } else {
                                colorClass = "stroke-slate-200 opacity-50";
                            }
                        } else {
                            if (currentStepData && currentStepData.edgeTypes) {
                                const type = currentStepData.edgeTypes[`${u.id}-${v.id}`];
                                if (type === 'TREE') { colorClass = "stroke-green-500"; strokeWidth = 3; }
                                else if (type === 'BACK') { colorClass = "stroke-red-500"; lineStyle = "5,5"; }
                                else if (type === 'FORWARD') { colorClass = "stroke-blue-500"; lineStyle = "5,5"; }
                                else if (type === 'CROSS') { colorClass = "stroke-yellow-500"; lineStyle = "5,5"; }
                                else if (type === 'RELAX') { colorClass = "stroke-amber-500"; strokeWidth = 4; useActiveMarker = true; }
                                else if (type === 'MST') { colorClass = "stroke-green-600"; strokeWidth = 4; useActiveMarker = true; }
                                else if (type === 'CHECK') { colorClass = "stroke-slate-400 opacity-90"; strokeWidth = 2; }
                            }

                            if (currentStepData && currentStepData.path) {
                                for (let i = 0; i < currentStepData.path.length - 1; i++) {
                                    const pU = currentStepData.path[i];
                                    const pV = currentStepData.path[i+1];
                                    if (edge.source === pU && edge.target === pV) {
                                        colorClass = "stroke-yellow-500";
                                        strokeWidth = 4;
                                        useActiveMarker = true;
                                    }
                                }
                            }
                        }

                        let labelText = edge.weight;
                        if ((algorithm === 'MaxFlow' || algorithm === 'MinCut') && currentStepData && currentStepData.flow) {
                            const f = currentStepData.flow[edge.source][edge.target] || 0;
                            labelText = `${f}/${edge.weight}`;
                        }

                        return (
                            <g key={idx} onClick={(e)=>handleEdgeClick(e, idx)} className={mode === 'delete' ? 'cursor-pointer hover:opacity-50' : ''}>
                                <path d={path} fill="none" className={`transition-all duration-300 ${colorClass}`} strokeWidth={strokeWidth} strokeDasharray={lineStyle} markerEnd={isDirected ? (useActiveMarker ? "url(#arrowhead-active)" : "url(#arrowhead)") : undefined} />
                                <g transform={`translate(${labelPos.x}, ${labelPos.y})`}>
                                    <rect x="-12" y="-8" width="24" height="16" fill="white" rx="4" className="stroke-slate-200 shadow-sm" strokeWidth="1" />
                                    <text dy="3" textAnchor="middle" className="text-[10px] font-bold fill-slate-600 select-none pointer-events-none">{labelText}</text>
                                </g>
                            </g>
                        );
                    })}
                    
                    {mode === 'addEdge' && sourceNodeForLine && <line x1={sourceNodeForLine.x} y1={sourceNodeForLine.y} x2={mousePos.x} y2={mousePos.y} className="stroke-blue-400 stroke-2 stroke-dashed pointer-events-none" />}
                    
                    {nodes.map(node => {
                        let color = "fill-slate-900 stroke-slate-700";

                        if (algorithm === 'MinCut' && currentStepData && currentStepData.nodeState) {
                            const group = currentStepData.nodeState[node.id]?.group;
                            if (group === 'S') color = "fill-green-100 stroke-green-600 stroke-[3px]";
                            if (group === 'T') color = "fill-red-100 stroke-red-600 stroke-[3px]";
                        } else if (currentStepData?.nodeState && currentStepData.nodeState[node.id]) {
                            const s = currentStepData.nodeState[node.id];
                            if (s.color === 'GRAY') color = "fill-gray-300 stroke-gray-500";
                            if (s.color === 'BLACK') color = "fill-slate-800 stroke-slate-900 text-white";
                        }

                        if (currentStepData && currentStepData.current === node.id) {
                            color = "fill-amber-100 stroke-amber-600 stroke-[2px]";
                        }

                        if (selectedNode === node.id) color = "fill-blue-100 stroke-blue-600";
                        if (mode === 'delete') color = "fill-white stroke-slate-300 hover:stroke-red-500";

                        const textColorClass = color.includes('slate-900') || color.includes('slate-800') ? "fill-white" : "fill-slate-700";

                        return (
                            <g key={node.id} transform={`translate(${node.x},${node.y})`} onClick={(e)=>handleNodeClick(e, node.id)} onMouseDown={(e)=>handleNodeMouseDown(e, node.id)} className={`transition-transform ${mode === 'move' ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'} ${mode==='delete'?'hover:opacity-50':''}`}>
                                <circle r="20" className={`stroke-2 transition-all duration-300 ${color} shadow-lg`} />
                                <text dy="5" textAnchor="middle" className={`font-bold select-none text-xs ${textColorClass}`}>{node.label}</text>
                                
                                {isAlgorithmRunning && currentStepData?.nodeState && (['BFS','DFS','Dijkstra','BellmanFord','Prim'].includes(algorithm)) && currentStepData.nodeState[node.id] &&
                                    <g transform="translate(0, -36)">
                                        <rect x="-28" y="-14" width="56" height="20" rx="6" fill="white" stroke="#cbd5e1" strokeWidth="1" className="shadow-sm opacity-95"/>
                                        <text y="-2" textAnchor="middle" className="text-[10px] font-mono fill-slate-700 font-bold">
                                            {algorithm === 'DFS' && `${currentStepData.nodeState[node.id].d||''}/${currentStepData.nodeState[node.id].f||''}`}
                                            {algorithm === 'BFS' && `d:${currentStepData.nodeState[node.id].d===Infinity?'∞':currentStepData.nodeState[node.id].d}`}
                                            {algorithm === 'Dijkstra' && `d:${currentStepData.nodeState[node.id].d===Infinity ? '∞' : currentStepData.nodeState[node.id].d}`}
                                            {algorithm === 'BellmanFord' && `d:${currentStepData.nodeState[node.id].d===Infinity ? '∞' : currentStepData.nodeState[node.id].d}`}
                                            {algorithm === 'Prim' && `k:${currentStepData.nodeState[node.id].key===Infinity ? '∞' : currentStepData.nodeState[node.id].key}`}
                                        </text>
                                    </g>
                                }
                                
                                {!isAlgorithmRunning && (
                                    <>
                                        {node.id === startNodeId && <circle r="4" cx="16" cy="-16" className="fill-purple-500 stroke-white stroke-2" />}
                                        {node.id === endNodeId && (category === 'flow' || ['Dijkstra','BellmanFord'].includes(algorithm)) && <circle r="4" cx="16" cy="16" className="fill-red-500 stroke-white stroke-2" />}
                                    </>
                                )}
                            </g>
                        )
                    })}
                </svg>
                
                {showLegend && ['BFS','DFS'].includes(algorithm) && (
                    <div className="absolute bottom-4 left-4 bg-white/95 p-3 rounded-lg shadow-xl border border-slate-200 text-xs pointer-events-none z-20 backdrop-blur-sm" dir="rtl">
                        <h4 className="font-bold mb-2 border-b pb-1 flex items-center gap-2 text-slate-700"><Palette size={12}/> מקרא</h4>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                            <div className="flex items-center gap-2"><div className="w-3 h-3 bg-white border border-slate-400 rounded-full"></div><span>לבן (טרם נסרק)</span></div>
                            <div className="flex items-center gap-2"><div className="w-3 h-3 bg-gray-300 border border-gray-500 rounded-full"></div><span>אפור (בתהליך)</span></div>
                            <div className="flex items-center gap-2"><div className="w-3 h-3 bg-slate-800 border border-black rounded-full"></div><span>שחור (נסרק)</span></div>
                            <div className="col-span-2 border-t my-1"></div>
                            <div className="flex items-center gap-2"><div className="w-8 h-1 bg-green-500 rounded"></div><span>קשת עץ</span></div>
                            <div className="flex items-center gap-2"><div className="w-8 h-1 bg-red-500 border-dashed border-b-2 border-transparent"></div><span>קשת אחורה</span></div>
                            <div className="flex items-center gap-2"><div className="w-8 h-1 bg-blue-500 border-dashed border-b-2 border-transparent"></div><span>קשת קדימה</span></div>
                            <div className="flex items-center gap-2"><div className="w-8 h-1 bg-yellow-500 border-dashed border-b-2 border-transparent"></div><span>קשת חוצה</span></div>
                        </div>
                    </div>
                )}
                
                {showLegend && algorithm === 'MinCut' && (
                    <div className="absolute bottom-4 left-4 bg-white/95 p-3 rounded-lg shadow-xl border border-slate-200 text-xs pointer-events-none z-20 backdrop-blur-sm" dir="rtl">
                        <h4 className="font-bold mb-2 border-b pb-1 flex items-center gap-2 text-slate-700"><Palette size={12}/> מקרא חתך</h4>
                        <div className="space-y-2">
                            <div className="flex items-center gap-2"><div className="w-3 h-3 bg-green-100 border border-green-600 rounded-full"></div><span>קבוצה S (מקור)</span></div>
                            <div className="flex items-center gap-2"><div className="w-3 h-3 bg-red-100 border border-red-600 rounded-full"></div><span>קבוצה T (בור)</span></div>
                            <div className="flex items-center gap-2"><div className="w-8 h-1 bg-red-600 border-dashed border-b-2 border-white"></div><span>קשת חתך (Cut)</span></div>
                        </div>
                    </div>
                )}
            </main>

            {/* Large info panel next to visualization */}
            <div className="w-80 bg-white border-l border-slate-200 p-4 overflow-y-auto z-20 sticky top-16 self-start" style={{maxHeight: 'calc(100vh - 96px)'}}>
                <h4 className="font-bold mb-3 text-slate-700">תצוגת מצב</h4>

                {/* Dedicated stack/queue area */}
                <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                        <strong className="text-sm">{algorithm === 'DFS' ? 'מחסנית (Stack)' : algorithm === 'BFS' ? 'תור (Queue)' : 'מחסנית / תור'}</strong>
                        <span className="text-xs text-slate-400">נוכחי: {currentStepData?.current !== undefined ? nodes.find(n=>n.id===currentStepData.current)?.label : '-'}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded shadow-sm min-h-[90px] overflow-y-auto" style={{maxHeight: '220px'}}>
                        {algorithm === 'DFS' && currentStepData?.stack && currentStepData.stack.length > 0 ? (
                            <div className="flex flex-col gap-2">
                                {[...currentStepData.stack].slice().reverse().map((id, idx) => (
                                    <div key={idx} className="flex items-center gap-3 bg-white p-2 rounded">
                                        <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold">{nodes.find(n=>n.id===id)?.label ?? id}</div>
                                        <div className="font-bold">{nodes.find(n=>n.id===id)?.label ?? id}</div>
                                        <div className="text-slate-400 text-xs ml-auto">{idx === 0 ? 'Top' : ''}</div>
                                    </div>
                                ))}
                            </div>
                        ) : algorithm === 'BFS' && currentStepData?.queue && currentStepData.queue.length > 0 ? (
                            <div className="flex flex-col gap-2">
                                {currentStepData.queue.map((id, idx) => (
                                    <div key={idx} className="flex items-center gap-3 bg-white p-2 rounded">
                                        <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold">{nodes.find(n=>n.id===id)?.label ?? id}</div>
                                        <div className="font-bold">{nodes.find(n=>n.id===id)?.label ?? id}</div>
                                        <div className="text-slate-400 text-xs ml-auto">{idx === 0 ? 'Front' : ''}</div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-slate-400">אין פריטים בתור/מחסנית</div>
                        )}
                    </div>
                </div>

                {/* Steps list (scrollable, large text) */}
                <div>
                    <div className="flex items-center justify-between mb-2">
                        <strong className="text-sm">כל השלבים</strong>
                        <span className="text-xs text-slate-400">לחץ על שלב לבחירה</span>
                    </div>
                    <div className="max-h-72 overflow-y-auto space-y-2">
                        {steps.map((s, i) => (
                            <div key={i} onClick={() => { setIsPlaying(false); setCurrentStepIndex(i); }} className={`p-3 rounded cursor-pointer text-base ${i === currentStepIndex ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-slate-800 border border-slate-100'}`}>
                                <div className="font-mono text-xs text-slate-400">שלב {i + 1}</div>
                                <div className="mt-1">{s.message}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>

        {showCheatSheet && (
            <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center z-50 backdrop-blur-sm p-4">
                <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col animate-in zoom-in-95 duration-200">
                    <div className="p-4 border-b flex justify-between items-center bg-slate-50 rounded-t-xl">
                        <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2"><BookOpen size={20} className="text-blue-600"/> {EXPLANATIONS[algorithm]?.title}</h3>
                        <button onClick={()=>setShowCheatSheet(false)} className="p-1 hover:bg-slate-200 rounded-full transition-colors"><X size={20} className="text-slate-500"/></button>
                    </div>
                    <div className="p-6 overflow-y-auto font-mono text-sm leading-relaxed whitespace-pre-wrap bg-white text-slate-700" dir="ltr">
                        {EXPLANATIONS[algorithm]?.content}
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

// 2. HUFFMAN VISUALIZER (steps + playback + full-tree view)
const HuffmanVisualizer = () => {
    const [inputStr, setInputStr] = useState("a:5, b:9, c:12, d:13, e:16, f:45");
    const [steps, setSteps] = useState([]);
    const [currentStepIndex, setCurrentStepIndex] = useState(-1);
    const [isPlaying, setIsPlaying] = useState(false);
    const [codes, setCodes] = useState({});
    const [root, setRoot] = useState(null);
    const [showFullTree, setShowFullTree] = useState(false);

    // Note: building only occurs when the user clicks the "בנה" button.

    useEffect(() => {
        if (!isPlaying) return;
        const iv = setInterval(() => {
            setCurrentStepIndex(i => {
                if (i >= steps.length - 1) { clearInterval(iv); setIsPlaying(false); return i; }
                return i + 1;
            });
        }, 900);
        return () => clearInterval(iv);
    }, [isPlaying, steps]);

    useEffect(() => {
        const s = steps[currentStepIndex];
        if (!s) return;
        if (s.codes) setCodes(s.codes);
        if (s.root) setRoot(s.root);
    }, [currentStepIndex, steps]);

        const buildHuffmanSteps = (str) => {
        const freqMap = {};
        // Detect format: if contains ':' treat as frequency table (a:5, b:9), else treat as raw text
        if (str.includes(':')) {
            const parts = str.split(',').map(p => p.trim()).filter(Boolean);
            parts.forEach(part => {
                const [char, freq] = part.split(':').map(s => s.trim());
                if (char && freq) freqMap[char] = parseInt(freq);
            });
        } else {
            // raw text: count characters (including space)
            for (let ch of str) {
                if (!ch) continue;
                freqMap[ch] = (freqMap[ch] || 0) + 1;
            }
        }

        let pq = Object.entries(freqMap).map(([char, freq], i) => ({ id: `n${i}`, char, freq, left: null, right: null }));
        pq.sort((a,b) => a.freq - b.freq || (''+a.char).localeCompare(b.char));

        const stepList = [];
        stepList.push({ message: 'אתחול תדירויות', queue: pq.map(n=>({ char: n.char, freq: n.freq })), root: null, codes: {} });

        let nodeId = pq.length;
        while (pq.length > 1) {
            const a = pq.shift();
            const b = pq.shift();
            const combined = { id: `n${nodeId++}`, char: null, freq: a.freq + b.freq, left: a, right: b };
            pq.push(combined);
            pq.sort((x,y) => x.freq - y.freq || (''+(x.char||'')).localeCompare(''+(y.char||'')));
            stepList.push({ message: `מיזוג: ${a.char ?? '●'}(${a.freq}) + ${b.char ?? '●'}(${b.freq}) => ${combined.freq}`, queue: pq.map(n=>({ char: n.char, freq: n.freq })), root: combined, codes: {} });
        }

        const finalRoot = pq[0] || null;
        const newCodes = {};
        const traverse = (node, prefix) => {
            if (!node) return;
            if (node.char !== null) newCodes[node.char] = prefix || '0';
            traverse(node.left, prefix + '0');
            traverse(node.right, prefix + '1');
        };
        traverse(finalRoot, '');

        stepList.push({ message: 'העץ הושלם - קידודים חישוביים', queue: [], root: finalRoot, codes: newCodes });

        setSteps(stepList);
        setCurrentStepIndex(0);
        setRoot(finalRoot);
        setCodes(newCodes);
    };

        const renderTreeSvg = (node, x=0, y=0, dx=120) => {
        if (!node) return null;
        const left = node.left;
        const right = node.right;
        return (
            <g key={node.id}>
                {left && (
                    <>
                        <line x1={x} y1={y} x2={x - dx} y2={y + 80} stroke="#cbd5e1" strokeWidth="2" />
                        <text x={(x + (x - dx)) / 2 - 10} y={(y + (y + 80)) / 2} className="text-xs fill-red-500 font-bold">0</text>
                        {renderTreeSvg(left, x - dx, y + 80, dx/1.6)}
                    </>
                )}
                {right && (
                    <>
                        <line x1={x} y1={y} x2={x + dx} y2={y + 80} stroke="#cbd5e1" strokeWidth="2" />
                        <text x={(x + (x + dx)) / 2 + 5} y={(y + (y + 80)) / 2} className="text-xs fill-green-600 font-bold">1</text>
                        {renderTreeSvg(right, x + dx, y + 80, dx/1.6)}
                    </>
                )}
                <circle cx={x} cy={y} r="22" fill="#0f172a" stroke="#e6e9ef" strokeWidth="2" />
                <text x={x} y={y + 6} textAnchor="middle" className="text-[12px] font-bold fill-white">{node.char ? `${node.char}:${node.freq}` : node.freq}</text>
            </g>
        );
    };

    return (
        <div className="p-6 bg-white h-full flex flex-col overflow-hidden">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h2 className="text-xl font-bold flex gap-2 items-center"><Binary/> קוד הופמן</h2>
                    <div className="text-sm text-slate-500">הזן תווים בתבנית <span className="font-mono">a:5, b:9</span></div>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={() => buildHuffmanSteps(inputStr)} className="px-3 py-2 bg-slate-100 rounded">בנה</button>
                    <button onClick={() => setIsPlaying(p => !p)} className="px-3 py-2 bg-blue-600 text-white rounded">{isPlaying ? 'השהה' : 'נגן'}</button>
                    <button onClick={() => { setIsPlaying(false); setCurrentStepIndex(i => Math.max(0, i-1)); }} className="px-3 py-2 bg-slate-100 rounded">הקודם</button>
                    <button onClick={() => { setIsPlaying(false); setCurrentStepIndex(i => Math.min(steps.length-1, i+1)); }} className="px-3 py-2 bg-slate-100 rounded">הבא</button>
                    <button onClick={() => setShowFullTree(true)} className="px-3 py-2 bg-emerald-600 text-white rounded">תצוגת עץ מלאה</button>
                </div>
            </div>

            <div className="flex gap-4 h-full">
                {/* Left: frequency & codes (shown after build) */}
                <aside className="w-80 bg-white border p-4 rounded overflow-auto">
                    <h4 className="font-bold mb-2">טבלת שכיחויות</h4>
                    {steps.length === 0 ? (
                      <div className="text-slate-400">לחץ "בנה" כדי לראות טבלת שכיחויות</div>
                    ) : (
                      <div className="space-y-1">
                        {(steps[0]?.queue || []).map((q, idx) => (
                          <div key={idx} className="flex justify-between text-sm">
                            <div className="font-bold">{q.char === ' ' ? 'SPC' : q.char}</div>
                            <div className="text-slate-600">{q.freq}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    <h4 className="font-bold mt-4 mb-2">טבלת קידודים</h4>
                    {steps.length === 0 ? (
                      <div className="text-slate-400">טבלת קידודים תופיע כאן לאחר הבנייה</div>
                    ) : Object.entries(codes).length === 0 ? (
                      <div className="text-slate-400">אין קודים עדיין</div>
                    ) : (
                      <div className="space-y-2">
                        {Object.entries(codes).map(([ch, cd]) => (
                          <div key={ch} className="flex items-center justify-between bg-slate-50 p-2 rounded">
                            <div className="font-bold">{ch === ' ' ? 'SPC' : ch}</div>
                            <div className="font-mono">{cd}</div>
                          </div>
                        ))}
                      </div>
                    )}
                </aside>

                {/* Center: tree canvas */}
                <div className="flex-1 bg-slate-50 p-4 rounded overflow-auto">
                    <div className="mb-4">
                        <input value={inputStr} onChange={(e) => setInputStr(e.target.value)} className="border p-2 rounded w-full font-mono" placeholder="a:5, b:9... או טקסט חופשי" />
                    </div>
                    <div className="border rounded bg-white p-2 h-80 overflow-auto">
                        <svg viewBox="-400 -20 800 420" className="w-full h-full">
                            {root ? renderTreeSvg(steps[currentStepIndex]?.root || root, 0, 0, 140) : <text x="0" y="20" className="fill-slate-500">אין עץ להצגה</text>}
                        </svg>
                    </div>
                </div>

                {/* Right: explanations and steps */}
                <aside className="w-96 bg-white border p-4 rounded overflow-auto font-mono text-sm leading-relaxed whitespace-pre-wrap" dir="ltr">
                    <h4 className="font-bold mb-2">הסבר האלגוריתם</h4>
                    <div className="text-slate-700 mb-4">{EXPLANATIONS['Huffman']?.content}</div>
                    <h4 className="font-bold mb-2">שלבי הבנייה</h4>
                    <div className="max-h-64 overflow-y-auto space-y-2">
                        {steps.map((s, i) => (
                            <div key={i} onClick={() => { setIsPlaying(false); setCurrentStepIndex(i); }} className={`p-2 rounded cursor-pointer ${i === currentStepIndex ? 'bg-blue-600 text-white' : 'bg-white'}`}>
                                <div className="text-xs text-slate-400">שלב {i+1}</div>
                                <div className="text-sm" dir="rtl">{s.message}</div>
                                {s.queue && s.queue.length > 0 && (
                                    <div className="mt-1 text-xs text-slate-500">תור: {s.queue.map(q => `${q.char ?? '●'}(${q.freq})`).join(', ')}</div>
                                )}
                            </div>
                        ))}
                    </div>
                </aside>
            </div>

            {showFullTree && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowFullTree(false)}>
                    <div className="bg-white w-[90%] h-[85%] p-6 rounded-lg overflow-auto" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-bold">עץ הופמן מלא</h3>
                            <button onClick={() => setShowFullTree(false)} className="px-3 py-1 rounded bg-slate-100">סגור</button>
                        </div>
                        <div className="flex gap-4">
                            <div className="flex-1 overflow-auto">
                                <svg viewBox="-800 -40 1600 800" className="w-full h-[70vh]">
                                    <g transform="translate(0,20)">
                                        {root ? renderTreeSvg(root, 0, 0, 260) : <text x="0" y="20" className="fill-slate-500">אין עץ להצגה</text>}
                                    </g>
                                </svg>
                            </div>
                            <div className="w-64 bg-slate-50 p-3 rounded">
                                <h4 className="font-bold mb-2">טבלת קידודים</h4>
                                {Object.entries(codes).map(([ch, cd]) => (
                                    <div key={ch} className="flex justify-between mb-1">
                                        <div className="font-bold">{ch === ' ' ? 'SPC' : ch}</div>
                                        <div className="font-mono">{cd}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// 3. KNAPSACK VISUALIZER
const KnapsackVisualizer = () => {
    const [capacity, setCapacity] = useState(10);
    const [itemsStr, setItemsStr] = useState("10:60, 20:100, 30:120"); // weight:value
    const [table, setTable] = useState([]);
    const [items, setItems] = useState([]);
    const [greedyResult, setGreedyResult] = useState(null);
    const [method, setMethod] = useState('DP'); // 'DP' or 'GREEDY'

    const solve = () => {
        const parsedItems = itemsStr.split(',').map((s, i) => {
            const [w, v] = s.split(':').map(n=>parseInt(n.trim()));
            return { id: i+1, w, v, ratio: v/w };
        }).filter(i => !isNaN(i.w));
        setItems(parsedItems);
        const W = parseInt(capacity);

        if (method === 'DP') {
            const n = parsedItems.length;
            const dp = Array(n + 1).fill().map(() => Array(W + 1).fill(0));
            for (let i = 1; i <= n; i++) {
                const { w, v } = parsedItems[i-1];
                for (let j = 0; j <= W; j++) {
                    if (w <= j) {
                        dp[i][j] = Math.max(v + dp[i-1][j-w], dp[i-1][j]);
                    } else {
                        dp[i][j] = dp[i-1][j];
                    }
                }
            }
            setTable(dp);
            setGreedyResult(null);
        } else {
            // Greedy
            const sorted = [...parsedItems].sort((a,b) => b.ratio - a.ratio);
            let currentW = 0;
            let currentV = 0;
            const selected = [];
            for (let item of sorted) {
                if (currentW + item.w <= W) {
                    currentW += item.w;
                    currentV += item.v;
                    selected.push(item);
                }
            }
            setGreedyResult({ items: selected, totalValue: currentV, totalWeight: currentW });
            setTable([]);
        }
    };

    return (
        <div className="p-6 h-full flex flex-col items-center overflow-auto bg-white">
            <h2 className="text-xl font-bold mb-4 flex gap-2"><Table/> בעיית התרמיל (0/1 Knapsack)</h2>
            
            <div className="flex gap-2 mb-4 bg-slate-100 p-1 rounded-lg">
                <button onClick={()=>setMethod('DP')} className={`px-4 py-1 rounded-md text-sm font-bold ${method==='DP'?'bg-white shadow text-blue-600':'text-slate-500'}`}>תכנון דינמי (אופטימלי)</button>
                <button onClick={()=>setMethod('GREEDY')} className={`px-4 py-1 rounded-md text-sm font-bold ${method==='GREEDY'?'bg-white shadow text-blue-600':'text-slate-500'}`}>חמדני (Heuristic)</button>
            </div>

            <div className="bg-blue-50 p-3 rounded mb-4 text-xs w-full max-w-2xl border border-blue-100">
                <h4 className="font-bold mb-1 flex items-center gap-1"><Info size={14}/> הסבר: {method === 'DP' ? 'תכנון דינמי' : 'גישה חמדנית'}</h4>
                {method === 'DP' ? 
                    <p>גישה זו מבטיחה פתרון אופטימלי לבעיית ה-0/1 (לקיחת פריט בשלמותו או לא). הטבלה נבנית כך שכל תא <code>c[i,w]</code> מייצג את השווי המקסימלי שניתן להשיג עם <code>i</code> הפריטים הראשונים וקיבולת <code>w</code>.</p> :
                    <p>גישה זו ממיינת את הפריטים לפי יחס שווי/משקל (Value Density) ולוקחת את הטובים ביותר כל עוד יש מקום. <br/><strong>שים לב:</strong> עבור בעיית 0/1 (פריטים שלמים), שיטה זו <u>אינה</u> מבטיחה פתרון אופטימלי, אך היא יעילה מאוד.</p>
                }
            </div>

            <div className="flex gap-4 mb-6 items-end">
                <div>
                    <label className="block text-xs font-bold mb-1">משקלים:ערכים</label>
                    <input value={itemsStr} onChange={(e)=>setItemsStr(e.target.value)} className="border p-2 rounded w-64 text-sm font-mono" dir="ltr"/>
                </div>
                <div>
                    <label className="block text-xs font-bold mb-1">קיבולת תרמיל (W)</label>
                    <input type="number" value={capacity} onChange={(e)=>setCapacity(e.target.value)} className="border p-2 rounded w-20 text-sm"/>
                </div>
                <button onClick={solve} className="bg-green-600 text-white px-4 py-2 rounded font-bold h-10 shadow-sm hover:bg-green-700 transition">חשב</button>
            </div>

            {method === 'DP' && table.length > 0 && (
                <div className="overflow-auto max-w-full border rounded shadow-sm">
                    <table className="text-sm text-center border-collapse">
                        <thead>
                            <tr>
                                <th className="p-2 border bg-slate-100 sticky left-0">פריט / משקל</th>
                                {table[0].map((_, i) => <th key={i} className="p-2 border bg-slate-50 w-10">{i}</th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {table.map((row, i) => (
                                <tr key={i}>
                                    <td className="p-2 border bg-slate-100 font-bold sticky left-0 text-left min-w-[120px]">
                                        {i===0 ? 'התחלה' : `#${i} (w:${items[i-1].w}, v:${items[i-1].v})`}
                                    </td>
                                    {row.map((val, j) => (
                                        <td key={j} className={`p-2 border ${val > 0 ? 'bg-green-50 font-bold text-green-700' : ''}`}>
                                            {val}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {method === 'GREEDY' && greedyResult && (
                <div className="w-full max-w-md bg-white border rounded-lg p-4 shadow-sm">
                    <h3 className="font-bold text-lg mb-2 text-slate-700">תוצאות האלגוריתם החמדני</h3>
                    <div className="space-y-2">
                        {greedyResult.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center p-2 bg-slate-50 rounded border border-slate-100">
                                <span className="font-bold text-blue-600">פריט {item.id}</span>
                                <span className="text-xs text-slate-500">משקל: {item.w} | שווי: {item.v}</span>
                                <span className="text-xs font-mono bg-blue-100 text-blue-800 px-2 py-1 rounded">יחס: {item.ratio.toFixed(2)}</span>
                            </div>
                        ))}
                    </div>
                    <div className="mt-4 pt-3 border-t flex justify-between font-bold">
                        <span>סה"כ משקל: {greedyResult.totalWeight}/{capacity}</span>
                        <span className="text-green-600">סה"כ שווי: {greedyResult.totalValue}</span>
                    </div>
                </div>
            )}
        </div>
    );
};

// 4. MATRIX CHAIN
const MatrixChainVisualizer = () => {
    const [dimsStr, setDimsStr] = useState("30, 35, 15, 5, 10, 20, 25");
    const [mTable, setMTable] = useState([]);
    const [sTable, setSTable] = useState([]);
    const [matrices, setMatrices] = useState([]);

    const parseMatrices = (str) => {
        const dims = str.split(',').map(s=>parseInt(s.trim())).filter(n=>!isNaN(n));
        const mats = [];
        for(let i=0; i<dims.length-1; i++) {
            mats.push({ id: i+1, rows: dims[i], cols: dims[i+1] });
        }
        return { dims, mats };
    }

    useEffect(() => {
        const { mats } = parseMatrices(dimsStr);
        setMatrices(mats);
    }, [dimsStr]);

    const solve = () => {
        const { dims: p } = parseMatrices(dimsStr);
        const n = p.length - 1;
        const m = Array(n).fill().map(() => Array(n).fill(0));
        const s = Array(n).fill().map(() => Array(n).fill(0));

        for (let l = 2; l <= n; l++) {
            for (let i = 0; i < n - l + 1; i++) {
                const j = i + l - 1;
                m[i][j] = Infinity;
                for (let k = i; k < j; k++) {
                    const q = m[i][k] + m[k+1][j] + p[i]*p[k+1]*p[j+1];
                    if (q < m[i][j]) {
                        m[i][j] = q;
                        s[i][j] = k;
                    }
                }
            }
        }
        setMTable(m);
        setSTable(s);
    };

    return (
        <div className="p-6 h-full flex flex-col items-center overflow-auto bg-white">
            <h2 className="text-xl font-bold mb-4 flex gap-2"><Calculator/> כפל שרשרת מטריצות</h2>
            
            <div className="flex flex-wrap gap-2 justify-center mb-6 max-w-4xl">
                {matrices.map((mat, idx) => (
                    <div key={idx} className="flex items-center">
                        <div className="bg-purple-50 border border-purple-200 p-2 rounded text-center min-w-[60px]">
                            <div className="font-bold text-xs text-purple-800">A<sub>{mat.id}</sub></div>
                            <div className="text-[10px] text-slate-500">{mat.rows}×{mat.cols}</div>
                        </div>
                        {idx < matrices.length - 1 && <span className="mx-1 text-slate-300">×</span>}
                    </div>
                ))}
            </div>

            <div className="mb-6 flex gap-2 w-full max-w-xl">
                <input value={dimsStr} onChange={(e)=>setDimsStr(e.target.value)} className="border p-2 rounded flex-1 text-sm shadow-sm" placeholder="Ex: 30, 35, 15, 5..."/>
                <button onClick={solve} className="bg-purple-600 text-white px-6 rounded font-bold shadow-sm hover:bg-purple-700">חשב</button>
            </div>
            
            {mTable.length > 0 && (
                <div className="flex flex-col gap-8 w-full max-w-4xl">
                    <div>
                        <h3 className="text-center font-bold mb-2 text-slate-700">טבלת M (עלות מינימלית)</h3>
                        <div className="overflow-x-auto">
                            <table className="border-collapse text-xs mx-auto">
                                <thead>
                                    <tr>
                                        <th className="p-2 border bg-purple-50">i \ j</th>
                                        {mTable.map((_, i) => <th key={i} className="p-2 border bg-purple-50 w-12 font-bold text-purple-900">{i+1}</th>)}
                                    </tr>
                                </thead>
                                <tbody>
                                    {mTable.map((row, i) => (
                                        <tr key={i}>
                                            <td className="p-2 border bg-purple-50 font-bold text-purple-900">{i+1}</td>
                                            {row.map((val, j) => (
                                                <td key={j} className={`border p-2 w-16 text-center ${i<=j ? 'bg-white' : 'bg-slate-50 text-slate-300'}`}>
                                                    {i<=j ? val.toLocaleString() : ''}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// 5. COIN CHANGE
const CoinChangeVisualizer = () => {
    const [amount, setAmount] = useState(10);
    const [coinsStr, setCoinsStr] = useState("1, 3, 4");
    const [result, setResult] = useState(null);
    const [method, setMethod] = useState('DP'); // 'DP' or 'GREEDY'

    const solve = () => {
        const coins = coinsStr.split(',').map(s=>parseInt(s.trim())).sort((a,b)=>a-b);
        const N = parseInt(amount);
        
        if (method === 'GREEDY') {
            let remaining = N;
            const breakdown = {};
            let count = 0;
            for (let i = coins.length - 1; i >= 0; i--) {
                const c = coins[i];
                if (c <= remaining) {
                    const num = Math.floor(remaining / c);
                    breakdown[c] = num;
                    count += num;
                    remaining -= num * c;
                }
            }
            if (remaining > 0) {
                setResult({ success: false, message: "השיטה החמדנית לא מצאה פתרון מדויק (נשארה שארית)" });
            } else {
                setResult({ success: true, count, breakdown, table: [] });
            }
        } else {
            // DP
            const f = Array(N+1).fill(Infinity);
            const firstCoin = Array(N+1).fill(0); 
            f[0] = 0;
            
            for(let i=1; i<=N; i++) {
                for(let c of coins) {
                    if(i >= c) {
                        if (f[i-c] + 1 < f[i]) {
                            f[i] = f[i-c] + 1;
                            firstCoin[i] = c;
                        }
                    }
                }
            }

            if (f[N] === Infinity) {
                setResult({ success: false, message: "אין פתרון באמצעות המטבעות הנתונים" });
            } else {
                const breakdown = {};
                let curr = N;
                while (curr > 0) {
                    const c = firstCoin[curr];
                    breakdown[c] = (breakdown[c] || 0) + 1;
                    curr -= c;
                }
                setResult({ success: true, count: f[N], breakdown, table: f });
            }
        }
    };

    const renderBreakdown = () => {
        if (!result || !result.success) return null;
        return (
            <div className="flex flex-wrap gap-2 mt-2">
                {Object.entries(result.breakdown).map(([coin, count]) => (
                    <div key={coin} className="flex items-center bg-orange-100 border border-orange-200 px-3 py-1 rounded-full text-orange-800 text-sm font-bold shadow-sm">
                        <span className="bg-white rounded-full w-5 h-5 flex items-center justify-center text-xs mr-2 border border-orange-300">{count}</span>
                        <span>×</span>
                        <span className="mr-1">{coin}</span>
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div className="p-6 h-full flex flex-col items-center bg-white">
            <h2 className="text-xl font-bold mb-4 flex gap-2"><Coins/> פריטת מטבעות (Min Coins)</h2>
            
            <div className="flex gap-2 mb-4 bg-slate-100 p-1 rounded-lg">
                <button onClick={()=>setMethod('DP')} className={`px-4 py-1 rounded-md text-sm font-bold ${method==='DP'?'bg-white shadow text-orange-600':'text-slate-500'}`}>תכנון דינמי (אופטימלי)</button>
                <button onClick={()=>setMethod('GREEDY')} className={`px-4 py-1 rounded-md text-sm font-bold ${method==='GREEDY'?'bg-white shadow text-orange-600':'text-slate-500'}`}>חמדני (Heuristic)</button>
            </div>

            <div className="bg-orange-50 p-3 rounded mb-6 text-xs w-full max-w-xl border border-orange-100">
                <h4 className="font-bold mb-1">הסבר:</h4>
                {method === 'DP' ? 
                    <p>אלגוריתם זה מוצא את כמות המטבעות המינימלית בוודאות על ידי בניית טבלה מלמטה למעלה. <code>f[i] = min(f[i-c] + 1)</code>.</p> :
                    <p>אלגוריתם זה תמיד לוקח את המטבע הגדול ביותר האפשרי. <br/><strong>זהירות:</strong> שיטה זו נכשלת עבור סטים לא קנוניים. דוגמה מכשילה: נסה מטבעות <code>1, 3, 4</code> עם יעד <code>6</code>. (חמדני ייתן 3 מטבעות: 4+1+1, דינמי ייתן 2: 3+3).</p>
                }
            </div>

            <div className="flex gap-4 mb-6 items-end bg-white p-4 rounded-lg border shadow-sm">
                <div>
                    <label className="block text-xs font-bold mb-1 text-slate-500">ערכי מטבעות</label>
                    <input value={coinsStr} onChange={(e)=>setCoinsStr(e.target.value)} className="border p-2 rounded text-sm w-40 font-mono" dir="ltr"/>
                </div>
                <div>
                    <label className="block text-xs font-bold mb-1 text-slate-500">סכום יעד</label>
                    <input type="number" value={amount} onChange={(e)=>setAmount(e.target.value)} className="border p-2 rounded w-20 text-sm font-bold"/>
                </div>
                <button onClick={solve} className="bg-orange-500 text-white px-6 py-2 rounded font-bold h-10 hover:bg-orange-600 transition">חשב</button>
            </div>

            {result && (
                <div className="w-full max-w-2xl">
                    {result.success ? (
                        <div className="bg-white border rounded-lg p-6 shadow-sm text-center">
                            <div className="text-3xl font-bold text-slate-800 mb-2">{result.count} <span className="text-lg font-normal text-slate-500">מטבעות סה"כ</span></div>
                            <div className="text-sm text-slate-500 mb-3">פירוט המטבעות שנבחרו:</div>
                            <div className="flex justify-center">{renderBreakdown()}</div>
                        </div>
                    ) : (
                        <div className="bg-red-50 text-red-700 p-4 rounded text-center border border-red-200 font-bold">
                            {result.message}
                        </div>
                    )}

                    {/* Show DP Table Preview if relevant */}
                    {method === 'DP' && result.success && result.table.length > 0 && result.table.length <= 20 && (
                        <div className="mt-6">
                            <h4 className="text-center font-bold text-sm text-slate-400 mb-2">מבט לתוך טבלת החישוב (עבור סכומים קטנים)</h4>
                            <div className="flex flex-wrap gap-1 justify-center">
                                {result.table.map((val, i) => (
                                    <div key={i} className="flex flex-col items-center border border-slate-100 p-1 rounded bg-slate-50 w-10">
                                        <span className="text-[10px] text-slate-400">{i}</span>
                                        <span className={`text-xs font-bold ${val===Infinity ? 'text-red-300' : 'text-slate-700'}`}>
                                            {val===Infinity ? '∞' : val}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

// --- MAIN APP ---
const App = () => {
  const [activeTab, setActiveTab] = useState('graphs');

  const tabs = [
    { id: 'graphs', label: 'אלגוריתמים בגרפים', icon: <Network size={18}/> },
    { id: 'flow', label: 'רשתות זרימה', icon: <Waves size={18}/> },
    { id: 'huffman', label: 'קוד הופמן', icon: <Binary size={18}/> },
    { id: 'knapsack', label: 'בעיית התרמיל', icon: <TrendingUp size={18}/> },
    { id: 'matrix', label: 'כפל מטריצות', icon: <Table size={18}/> },
    { id: 'coins', label: 'פריטת מטבעות', icon: <Coins size={18}/> },
  ];

  return (
    <div className="flex flex-col h-screen bg-slate-100 font-sans text-slate-800" dir="rtl">
      <nav className="bg-white shadow-sm px-4 flex gap-1 overflow-x-auto border-b">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap
              ${activeTab === tab.id ? 'border-blue-600 text-blue-600 bg-blue-50' : 'border-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-700'}
            `}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </nav>

      <div className="flex-1 overflow-hidden">
        {activeTab === 'graphs' && <GraphVisualizer category="general" />}
        {activeTab === 'flow' && <GraphVisualizer category="flow" />}
        {activeTab === 'huffman' && <HuffmanVisualizer />}
        {activeTab === 'knapsack' && <KnapsackVisualizer />}
        {activeTab === 'matrix' && <MatrixChainVisualizer />}
        {activeTab === 'coins' && <CoinChangeVisualizer />}
      </div>
    </div>
  );
};

export default App;