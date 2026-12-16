/* The content of the map. To add a place, add one line to its realm:
   id | Name | x,y | needs (ids, comma separated) | what it is | where it fits | basics; separated; by; semicolons
   World is 3200 x 2320. South (high y) is basics, north is the frontier, west is theory, east is machines. */
const REALMS = [
{ id:'basics', name:'First steps', color:'#c08a24', label:[1800,2232], emblem:['lighthouse',2010,2190],
  links:[['CS50x, Harvard’s free first course','https://cs50.harvard.edu/x/'],['The Missing Semester, for the command line','https://missing.csail.mit.edu/']],
  places:`
compthink|Computational thinking|1440,2100||Breaking a problem into small, exact steps that a machine could follow without guessing.|Every other place on this map assumes this habit. Code is just the notation for it.|Breaking a problem into parts;Spotting patterns;Leaving out detail that does not matter;Writing steps in order;Checking the steps by hand
computer|What a computer does|1610,2110||A machine that fetches an instruction, does it, and moves on to the next, billions of times a second.|The rest of computer science explains either how this works underneath or what you can build on top.|Input, storage, processing, output;Hardware and software;What a program is;What an operating system is for
binary|Binary and hex|1780,2110|computer|Counting with two digits, and the shorthand programmers use to read long runs of them.|The shared language of circuits, memory, files and encryption.|Place value in base 2;Converting to and from decimal;Bits and bytes;Hexadecimal;Negative numbers in two’s complement
encoding|Data as numbers|1930,2050|binary|How letters, pictures and sound become plain numbers, and back again.|Files, network packets and pixels are all encodings someone agreed on.|ASCII and Unicode;UTF-8;Pixels and RGB;Sampling sound;Lossy and lossless compression
files|Files and the command line|1700,1985|computer|Talking to the computer by typing, and finding your way around its folders.|Git, servers and nearly every developer tool expect you to be at home here.|Paths and folders;Moving, copying, deleting;Running a program;Pipes and redirection;Environment variables`},

{ id:'prog', name:'Programming', color:'#b5402a', label:[1490,1775], emblem:['forge',1235,1850],
  links:[['Automate the Boring Stuff with Python','https://automatetheboringstuff.com/'],['The official Python tutorial','https://docs.python.org/3/tutorial/']],
  places:`
vars|Variables and types|1410,1950|compthink|Named boxes for values, and the kinds of value that can go in them.|The first words of every language. Type systems later grow out of this idea.|Assigning and reassigning;Numbers, text, true and false;Converting between types;Naming things well
control|Conditions and loops|1550,1880|vars|Choosing what to do next, and doing it again until something changes.|With these two, a language can already express any computation.|if, else;Comparison and and/or/not;while loops;for loops;Off-by-one mistakes
functions|Functions|1400,1800|control|A named piece of work you can call with different inputs.|The unit that testing, recursion, libraries and APIs are all built from.|Parameters and arguments;Return values;Scope;Splitting a long program up;Pure functions and side effects
lists|Lists, strings and dictionaries|1660,1820|control|Holding many values together, in order or by name.|The everyday version of data structures. You use them before learning how they work inside.|Indexing and slicing;Looping over a list;Adding and removing;Key and value lookups;String methods
debug|Debugging|1270,1700|functions|Finding out why a program does something other than what you meant.|The skill you will use daily in every realm.|Reading an error message;Making the bug happen on demand;Print statements;Breakpoints and stepping;Narrowing down by halves
recursion|Recursion|1420,1660|functions|A function that solves a problem by calling itself on a smaller one.|The key to trees, sorting, parsing and dynamic programming.|Base case;Recursive case;The call stack;Tracing factorial by hand;When a loop is better
oop|Objects and classes|1580,1690|functions,lists|Bundling data with the functions that work on it.|How most large codebases are organized, and the ground for design patterns.|Classes and instances;Methods and state;Encapsulation;Inheritance;Composition;Interfaces
memory|Memory and pointers|1800,1770|functions,binary|Where values actually live, and how one value can point at another.|The bridge from programming to machines. Arrays, operating systems and exploits all need it.|Addresses;Stack and heap;References and pointers;Allocating and freeing;Copying versus sharing`},

{ id:'math', name:'Mathematics', color:'#4a5aa8', label:[640,1985], emblem:['temple',1050,1870],
  links:[['Discrete Mathematics: An Open Introduction','https://discrete.openmathbooks.org/dmoi4.html'],['3Blue1Brown on linear algebra','https://www.3blue1brown.com/topics/linear-algebra'],['Seeing Theory, probability in pictures','https://seeing-theory.brown.edu/']],
  places:`
logic|Logic|1150,2070|compthink|Exact rules for what follows from what.|Becomes if-statements in code, gates in hardware and proofs in theory.|And, or, not;Truth tables;If-then;For all, there exists;De Morgan’s laws
sets|Sets and functions|980,2110|logic|Collections of things, and rules that map one collection to another.|The vocabulary the rest of mathematics here is written in. Relational databases are sets too.|Union and intersection;Subsets;Cartesian product;Relations;One-to-one and onto
proofs|Proof and induction|870,1920|logic|Showing that something is always true, not just in the cases you tried.|How we know an algorithm is correct and that some problems cannot be solved.|Direct proof;Contradiction;Contrapositive;Induction;Loop invariants
counting|Counting|800,2095|sets|Working out how many ways something can happen without listing them.|Tells you how fast a search space explodes, and leads into probability.|Product and sum rules;Permutations;Combinations;Pigeonhole principle
graphtheory|Graph theory|700,1830|sets,proofs|Dots joined by lines, and what can be said about them.|Maps, networks, social links and this very chart are graphs.|Vertices and edges;Degree;Paths and cycles;Trees;Directed graphs;Coloring
numbertheory|Number theory|500,1870|proofs|The behavior of whole numbers, remainders and primes.|Once thought useless. It now protects almost every website.|Divisibility;Primes;Greatest common divisor;Modular arithmetic;Modular inverses
probability|Probability|610,2090|counting|Reasoning about things that might happen.|Machine learning, information theory and randomized algorithms all rest on it.|Events and outcomes;Conditional probability;Bayes’ rule;Random variables;Expected value
linalg|Vectors and matrices|390,1990|sets|Lists of numbers you can add, stretch and rotate, and grids that do it.|The working language of graphics, machine learning and quantum computing.|Vectors;Dot product;Matrix multiplication;Linear transformations;Eigenvectors
calculus|Calculus and gradients|320,1840|sets|How a result changes when you nudge its inputs.|What lets a model improve itself one small step at a time.|Slope and derivative;Chain rule;Partial derivatives;The gradient;Minima and maxima
stats|Statistics|430,2140|probability|Drawing careful conclusions from samples.|The difference between a model that learned something and one that got lucky.|Mean and variance;Distributions;Sampling;Confidence;Correlation and causation`},

{ id:'arch', name:'Computer architecture', color:'#4f8a86', label:[2450,2142], emblem:['mill',2790,2120],
  links:[['Nand2Tetris, build a computer from gates','https://www.nand2tetris.org/'],['Dive Into Systems, a free textbook','https://diveintosystems.org/']],
  places:`
floats|Floating point|2130,1870|binary|How computers store fractions, and why 0.1 + 0.2 is not quite 0.3.|Explains odd results in finance, graphics and training neural networks.|Sign, exponent, fraction;Rounding;Comparing safely;Infinity and NaN;Precision loss
gates|Logic gates|2150,2010|logic,binary|Tiny switches that turn the rules of logic into electricity.|The point where mathematics becomes a machine.|AND, OR, NOT, XOR;NAND builds everything;Truth table to circuit;Transistors as switches
adders|Circuits that add and remember|2310,2060|gates|Gates wired to do arithmetic, and loops of gates that hold a bit.|Put an adder next to some memory and you nearly have a processor.|Half and full adders;Multiplexers;Latches and flip-flops;Registers;The clock
cpu|Inside the CPU|2450,1990|adders|The part that fetches, decodes and carries out instructions.|Everything above this line is software. Everything below it is wiring.|Fetch, decode, execute;Registers;ALU;Program counter;Instruction sets
assembly|Assembly language|2330,1890|cpu,memory|The processor’s own instructions, written so that people can read them.|What compilers produce and what security researchers read.|Moving data;Arithmetic and jumps;The stack frame;Calling a function;Reading compiler output
memhier|Caches and memory|2620,2040|cpu|Small fast memory in front of big slow memory.|Why two programs with the same Big O can differ tenfold in speed.|Registers to disk;Cache lines;Hits and misses;Locality;Row order versus column order
pipeline|Pipelines and multicore|2610,1880|assembly,memhier|Overlapping instructions, and several processors at once.|The reason modern programs need threads to get faster.|Pipeline stages;Hazards;Branch prediction;Multiple cores;Amdahl’s law
gpu|GPUs|2790,1950|pipeline|Thousands of simple cores doing the same thing to different data.|Built for games, and now the engine of deep learning.|CPU versus GPU;Data parallelism;Throughput and latency;Moving data to the card`},

{ id:'ds', name:'Data structures', color:'#6f8f4e', label:[1690,1462], emblem:['tree',1935,1430],
  links:[['VisuAlgo, structures animated','https://visualgo.net/en'],['Algorithms by Sedgewick and Wayne','https://algs4.cs.princeton.edu/home/']],
  places:`
arrays|Arrays|1710,1620|lists,memory|Values side by side in memory, so any one can be reached at once.|The plainest structure, and the one most others are built on.|Contiguous memory;Index arithmetic;Dynamic resizing;Cost of inserting in the middle;Two-dimensional arrays
linked|Linked lists|1850,1580|arrays|Values scattered in memory, each pointing to the next.|Your first structure made of pointers. Trees are the same idea with more arrows.|Nodes;Inserting and deleting;Singly and doubly linked;Reversing a list;Arrays compared
stackq|Stacks and queues|1745,1505|arrays|Last in, first out. First in, first out.|Undo buttons, function calls, task scheduling and graph search.|Push and pop;Enqueue and dequeue;Ring buffers;Matching brackets;The call stack
hash|Hash tables|1560,1550|arrays,bigo|Turning a key into an address, so lookups take about one step.|The structure behind dictionaries, caches and many database joins.|Hash functions;Buckets;Collisions;Load factor;When order matters
trees|Trees|1800,1390|linked,recursion|Data that branches, from one root down to many leaves.|File systems, web pages, parsers and indexes are all trees.|Root, parent, child, leaf;Binary search trees;In, pre and post order;Height;Why balance matters
heaps|Heaps|1640,1380|trees|A tree that always keeps the smallest, or largest, item on top.|Powers priority queues, so also schedulers and shortest paths.|Heap property;Stored in an array;Sift up and down;Priority queues;Heapsort
graphs|Graphs in code|1500,1420|trees,graphtheory|Storing places and connections so that a program can walk them.|The most general structure. Half of the famous algorithms run on it.|Adjacency list;Adjacency matrix;Weighted edges;Directed or not;Modeling a problem as a graph
btree|Balanced trees|1890,1290|trees|Trees that rearrange themselves so they never become slow.|The reason a database finds one row among millions.|Rotations;Red-black trees;B-trees;Range queries;Logarithmic height`},

{ id:'algo', name:'Algorithms', color:'#b5402a', label:[1150,1500], emblem:['windmill',960,1610],
  links:[['Algorithms by Sedgewick and Wayne','https://algs4.cs.princeton.edu/home/'],['cp-algorithms, clear reference pages','https://cp-algorithms.com/']],
  places:`
bigo|Big O|1290,1560|lists,functions|A way to say how the work grows as the input grows.|The yardstick for every algorithm and structure from here on.|Counting steps;Constant, log, linear, quadratic;Worst and average case;Space as well as time;Dropping constants
bsearch|Binary search|1130,1600|bigo|Finding something in a sorted list by halving it again and again.|The smallest example of a clever algorithm beating a fast computer.|Needs sorted data;Low, high, middle;Getting the edges right;Searching on the answer
sorting|Sorting|1330,1440|bigo,recursion|Putting things in order, and the many ways to do it.|The standard place to compare ideas: simple, recursive, in place, stable.|Insertion sort;Merge sort;Quicksort;Stability;The n log n limit
divide|Divide and conquer|1180,1410|sorting|Split the problem, solve the halves, join the answers.|A strategy you can reuse, from fast multiplication to big data.|Split, solve, combine;Recurrences;Master theorem;Closest pair of points
greedy|Greedy algorithms|1020,1450|sorting|Taking the best-looking step each time and never going back.|Fast when it works. The skill is proving that it does.|Interval scheduling;Huffman coding;Exchange argument;When greedy fails
dp|Dynamic programming|1040,1300|recursion,bigo|Solving each small piece once and remembering the answer.|Turns hopeless recursion into something quick. Used in DNA matching and route planning.|Overlapping subproblems;Memoization;Bottom-up tables;Knapsack;Edit distance
traversal|Graph traversal|1350,1300|graphs,stackq|Visiting everything reachable, breadth first or depth first.|The base for routing, garbage collection, web crawling and puzzle solving.|Breadth-first search;Depth-first search;Marking visited;Connected parts;Topological sort
shortest|Shortest paths|1200,1240|traversal,heaps|Finding the cheapest way from here to there.|What maps apps and internet routers do all day.|Dijkstra;Negative edges and Bellman-Ford;A* search;All pairs;Rebuilding the path`},

{ id:'theory', name:'Theory of computation', color:'#7a5a8c', label:[640,1480], emblem:['tower',280,1440],
  links:[['Introduction to Theoretical Computer Science','https://introtcs.org/public/'],['Turing machines, Stanford Encyclopedia','https://plato.stanford.edu/entries/turing-machine/']],
  places:`
automata|Finite automata|770,1620|proofs,graphtheory|A machine with a handful of states and no other memory.|The simplest model of a computer, and a good way to design menus, protocols and games.|States and transitions;Accepting a string;Deterministic or not;Drawing a state diagram
regex|Regular expressions|620,1590|automata|Compact patterns for matching text.|Theory you can use the same afternoon, in any editor or language.|Characters and classes;Repeats;Groups;Turning a pattern into an automaton;What patterns cannot match
infotheory|Information theory|430,1600|probability|Measuring information, surprise and the limits of compression.|Links compression, communication and the loss functions of machine learning.|Bits of surprise;Entropy;Compression limits;Noisy channels;Cross-entropy
cfg|Grammars|770,1390|regex|Rules that build nested structures such as sentences and code.|How a programming language is defined, and where parsers begin.|Production rules;Parse trees;Ambiguity;Pushdown automata;Chomsky hierarchy
turing|Turing machines|580,1350|cfg|A tape, a head and a few rules, enough to compute anything computable.|The definition of what a computer is, older than computers.|Tape and head;Writing a simple machine;Universal machines;Church-Turing thesis
halting|The halting problem|410,1370|turing|No program can decide, for every program, whether it will ever stop.|Proof that some questions are beyond all computers, however fast.|Decidable and undecidable;The diagonal argument;Reductions;What it means for bug finders
pnp|P versus NP|660,1230|turing,dp|Is finding an answer really harder than checking one?|The great open question of the field. Encryption bets that the answer is yes.|Polynomial time;Verifying a solution;The classes P and NP;Why nobody knows
npc|NP-completeness|470,1230|pnp|A family of hard problems that stand or fall together.|Tells you when to stop looking for a perfect algorithm and settle for a good one.|Boolean satisfiability;Reductions;Traveling salesman;Approximation;Heuristics`},

{ id:'lang', name:'Languages and compilers', color:'#c08a24', label:[2240,1512], emblem:['babel',2480,1650],
  links:[['Crafting Interpreters, free online','https://craftinginterpreters.com/']],
  places:`
functional|Functional programming|2060,1680|recursion|Building programs from functions that never change their inputs.|Shapes modern JavaScript, data pipelines and code that runs in parallel.|Immutability;Map, filter, reduce;Higher-order functions;Closures;Avoiding side effects
types|Type systems|2220,1640|oop,logic|Rules that catch mistakes before the program runs.|Logic doing practical work inside your editor.|Static and dynamic;Inference;Generics;Union types;What types can prove
gc|Garbage collection|2360,1560|memory,traversal|Reclaiming memory that nothing can reach any more.|A graph search running quietly inside Java, Python, Go and JavaScript.|Reachability;Reference counting;Mark and sweep;Generations;Memory leaks
parsing|Lexing and parsing|2080,1450|cfg,trees|Turning raw text into a tree that a program can work with.|The first half of any compiler, and useful for every file format.|Tokens;Syntax trees;Recursive descent;Precedence;Good error messages
interp|Interpreters|2230,1390|parsing|A program that runs other programs.|Writing one changes how you read every language afterward.|Walking the tree;Environments and scope;Bytecode;Virtual machines;Just-in-time compiling
compilers|Compilers|2390,1410|interp,assembly|Translating a whole program into fast machine code.|Joins theory, trees and hardware in a single piece of software.|Intermediate representation;Optimizations;Register allocation;Code generation;Linking`},

{ id:'os', name:'Operating systems', color:'#4a5aa8', label:[2835,1600], emblem:['castle',3010,1500],
  links:[['Operating Systems: Three Easy Pieces','https://pages.cs.wisc.edu/~remzi/OSTEP/']],
  places:`
process|Processes|2650,1720|cpu,files|A running program, fenced off from all the others.|The basic unit an operating system juggles. Containers are a refinement of it.|Program versus process;Kernel and user mode;System calls;fork and exec;Signals
threads|Threads|2600,1570|process|Several lines of work inside one process, sharing memory.|How one program uses many cores, and where the hardest bugs live.|Thread versus process;Sharing memory;Starting and joining;Thread pools;Async as an alternative
locks|Locks and races|2640,1440|threads|Keeping threads from trampling each other’s work.|The same trouble returns in databases and distributed systems.|Race conditions;Mutexes;Deadlock;Semaphores;Atomic operations
virtual|Virtual memory|2830,1740|memhier,process|Giving every program the illusion of having memory to itself.|Where hardware and the operating system cooperate most closely.|Pages and frames;Page tables;TLB;Page faults;Swapping
sched|Scheduling|2780,1500|process,stackq|Deciding which process runs next, and for how long.|The same fairness puzzles appear in cloud clusters and networks.|Context switches;Round robin;Priorities;Fairness and response time
fs|File systems|2980,1670|process,trees|Turning a plain row of disk blocks into named files and folders.|Databases solve the same problem with stricter promises.|Blocks;Inodes;Directories;Journaling;Permissions
vms|Virtual machines and containers|2880,1390|virtual,sched|Running whole computers, or sealed-off apps, inside another computer.|What the cloud actually sells.|Hypervisors;Namespaces and cgroups;Images;Docker;When to use which`},

{ id:'se', name:'Software engineering', color:'#6f8f4e', label:[1665,1088], emblem:['church',1390,1150],
  links:[['Learn Git Branching, an interactive game','https://learngitbranching.js.org/'],['Refactoring Guru, patterns illustrated','https://refactoring.guru/']],
  places:`
git|Version control|1710,1195|files|A history of your project that you can branch, merge and rewind.|How every team works. Underneath, Git is a graph of hashes.|Commit;Branch and merge;Resolving conflicts;Remotes and pull requests;Undoing safely
testing|Testing|1540,1190|functions,debug|Code that checks your code, every time you change it.|Lets you change old programs without fear.|Unit tests;Integration tests;Edge cases;Test doubles;Writing the test first
teams|Code review and teamwork|1860,1150|git|Reading each other’s changes, and agreeing on what to build next.|Most software is limited by communication, not typing speed.|Small pull requests;Useful review comments;Issues and planning;Agile in practice;Writing documentation
cleancode|Readable code and refactoring|1420,1010|testing,oop|Improving the shape of code without changing what it does.|Code is read far more often than it is written.|Naming;Small functions;Removing duplication;Code smells;Safe small steps
patterns|Design patterns|1560,970|cleancode|Named answers to design problems that keep coming back.|A shared vocabulary, so that one word can replace a diagram.|Strategy;Observer;Factory;Adapter;When not to use one
cicd|Build and release|1800,1030|git,testing|Machines that test and ship every change for you.|Connects your laptop to the running product.|Build scripts;Dependencies;Continuous integration;Deployment;Rolling back
sysarch|Software architecture|1690,900|patterns|The few decisions about structure that are expensive to change later.|Where code design meets databases, networks and teams.|Layers;Coupling and cohesion;Monolith or services;Events;Writing down trade-offs`},

{ id:'db', name:'Databases', color:'#b5402a', label:[2150,1080], emblem:['granary',2360,1180],
  links:[['SQLBolt, short interactive lessons','https://sqlbolt.com/'],['Use the Index, Luke','https://use-the-index-luke.com/']],
  places:`
relational|The relational model|2040,1200|sets,lists|Storing facts as tables of rows, linked by shared keys.|Set theory from 1970 that still runs most businesses.|Tables, rows, columns;Primary keys;Foreign keys;One-to-many and many-to-many
sql|SQL|2200,1190|relational|Asking for the data you want, and letting the database work out how.|One of the most useful and longest-lived skills on the map.|SELECT and WHERE;JOIN;GROUP BY;Subqueries;INSERT, UPDATE, DELETE
normal|Normalization|2010,1060|relational|Arranging tables so that each fact is stored in exactly one place.|Prevents whole classes of bugs before any code is written.|Update anomalies;First to third normal form;Splitting tables;When to denormalize
indexes|Indexes|2140,980|sql,btree|Extra structures that let the database skip most of the table.|A balanced tree turned into an enormous speedup.|Full scans;B-tree indexes;Multi-column order;Cost on writes;Covering indexes
txn|Transactions|2320,1050|sql,locks|A group of changes that happens completely or not at all.|How a bank transfer survives a power cut.|ACID;Commit and rollback;Isolation levels;Write-ahead log;Deadlocks
nosql|NoSQL stores|1990,930|hash,sql|Databases that drop some rules of tables to gain speed or flexibility.|Makes sense once you know which promises are being given up.|Key-value;Document;Wide-column;Graph databases;Choosing one
queryopt|Query planning|2270,920|indexes|How a database chooses between a hundred ways to answer you.|Algorithms and statistics deciding the speed of your app.|Reading EXPLAIN;Join algorithms;Row estimates;Fixing a slow query`},

{ id:'net', name:'Networks', color:'#c08a24', label:[2700,1150], emblem:['bridge',2980,1290],
  links:[['Beej’s Guide to Network Programming','https://beej.us/guide/bgnet/'],['High Performance Browser Networking','https://hpbn.co/']],
  places:`
packets|Packets and layers|2560,1270|encoding|Chopping messages into labeled pieces, with each layer minding its own job.|The trick that let the internet grow without being redesigned.|Packets and headers;The layer model;Encapsulation;Ethernet and Wi-Fi;Latency and bandwidth
ip|IP and routing|2700,1240|packets,shortest|Addresses for machines, and routers passing packets closer each hop.|Shortest paths running at the scale of a planet.|IP addresses;Subnets;Routing tables;NAT;IPv6;traceroute
tcp|TCP and UDP|2840,1210|ip|Reliable delivery over an unreliable network, or quick delivery without promises.|Nearly all the internet’s traffic rides on one of these two.|Ports;Three-way handshake;Acknowledgment and retry;Congestion control;When UDP wins
dns|DNS|2540,1090|ip|The internet’s address book, turning names into numbers.|Small, old, and the cause of many outages.|Domain names;Resolvers;Record types;Caching and TTL
http|HTTP|2740,1060|tcp,dns|The request and response language of the web.|Websites, apps and most APIs all speak it.|Methods;Status codes;Headers;Cookies;HTTP/2 and HTTP/3
sockets|Socket programming|3000,1130|tcp,process|Writing two programs that talk across a network.|Makes all the layers real. A tiny chat app is a great first project.|Server and client;Bind, listen, accept;Blocking reads;Many clients at once;Designing a protocol
cdn|Caching and load balancing|2580,950|http,hash|Keeping copies near people, and sharing the work between servers.|The first two tools for making a site serve millions.|Browser cache;Content delivery networks;Round robin;Health checks;Invalidating a cache`},

{ id:'web', name:'Web and interfaces', color:'#4f8a86', label:[1560,668], emblem:['tents',1250,800],
  links:[['MDN, learn web development','https://developer.mozilla.org/en-US/docs/Learn_web_development'],['Laws of UX','https://lawsofux.com/']],
  places:`
html|HTML and CSS|1480,800|files|Structure and style, the two plain-text languages behind every page.|The fastest way to make something that other people can open.|Elements;Semantic tags;Selectors;Box model;Flexbox and grid;Responsive layout
js|JavaScript and the page|1380,690|html,functions|Making a page respond to the person using it.|The language that browsers speak, and a second home for what you know.|Selecting elements;Events;Changing the page;Promises and fetch;Browser dev tools
apis|APIs|1640,760|http,js|Agreed ways for one program to ask another for something.|The seam between front end, back end and other companies’ services.|JSON;REST;Designing an endpoint;Authentication keys;Rate limits
frontend|Front-end frameworks|1340,560|js,oop|Describing what the screen should look like for each state, and letting a library do the rest.|Where most product interface work happens today.|Components;State and props;Rendering;Routing;Build tools
backend|Servers and back ends|1770,680|apis,sql|The program behind the screen that holds the rules and the data.|Joins networks, databases and security in a single job.|Routes and handlers;Connecting a database;Sessions;Validation;Deploying
usability|Usability|1500,560|html|Designing things so that people can use them without help.|Reminds every other realm who it is all for.|Watching people use it;Feedback;Consistency;Error messages;Prototyping on paper
access|Accessibility|1640,520|usability|Building for people who cannot see, hear or use a mouse as you do.|Often a legal duty, and it improves the product for everyone.|Keyboard use;Screen readers;Color contrast;Labels and alt text;WCAG`},

{ id:'sec', name:'Security', color:'#7a5a8c', label:[2920,800], emblem:['gate',2680,790],
  links:[['PortSwigger Web Security Academy','https://portswigger.net/web-security'],['Cryptopals, learn crypto by breaking it','https://cryptopals.com/']],
  places:`
threat|Thinking about threats|2880,950|http|Asking what you are protecting, from whom, and what happens if you fail.|The habit to learn before any tool.|Assets and attackers;Attack surface;Least privilege;Defense in depth;Phishing and people
hashing|Cryptographic hashes|2770,880|hash,binary|A fingerprint for data that cannot be run backward.|Used in passwords, Git, downloads, signatures and blockchains.|One-way functions;Collisions;SHA-256;Checking integrity;Why MD5 is broken
auth|Passwords and logins|2790,680|hashing,http|Proving who someone is, and deciding what they may do.|The front door of every site, so the first place attackers try.|Salting and slow hashes;Sessions and tokens;Multi-factor;OAuth;Authorization
symmetric|Symmetric encryption|2910,680|hashing|Locking and unlocking with the same shared key.|Protects your disk and nearly all the bytes you send.|Keys;Block ciphers and AES;Modes;Nonces;Authenticated encryption
pubkey|Public-key cryptography|3030,610|numbertheory,symmetric|A lock that anyone can close and only you can open.|Number theory that let strangers trade safely online.|Public and private keys;RSA;Diffie-Hellman;Signatures;Elliptic curves
tls|HTTPS and TLS|3050,760|pubkey,http|The handshake behind the padlock in your browser.|Hashes, shared keys and public keys all working in one protocol.|Certificates;Certificate authorities;The handshake;Forward secrecy;Common mistakes
webvuln|Web vulnerabilities|3050,930|threat,sql|The handful of mistakes behind a great many break-ins.|Learn to attack your own site so that you can defend it.|SQL injection;Cross-site scripting;CSRF;Broken access control;OWASP Top 10
exploits|Memory exploits|2900,550|assembly,virtual|How a careless copy can hand over control of a program.|A big reason for Rust, and for many urgent updates.|Buffer overflow;Return addresses;Stack canaries;ASLR;Memory-safe languages`},

{ id:'ml', name:'Machine learning', color:'#c08a24', label:[905,1040], emblem:['observatory',1170,990],
  links:[['An Introduction to Statistical Learning, free PDF','https://www.statlearning.com/'],['Dive into Deep Learning','https://d2l.ai/']],
  places:`
aisearch|Search and planning|1080,1120|traversal|Finding a plan by exploring possible futures.|Classic AI. It still plays chess and plans deliveries.|State spaces;Heuristics;A*;Minimax;Alpha-beta pruning;Constraint problems
mlbasics|Learning from data|900,1130|stats,linalg,lists|Letting examples, not rules, decide what a program does.|The turning point from writing behavior to training it.|Features and labels;Training and test sets;Supervised or not;A baseline first;Cleaning data
regression|Regression|750,1080|mlbasics,calculus|Fitting a line, or a curve, to predict a number.|Gradient descent in its simplest form. Neural networks scale it up.|Linear model;Loss function;Gradient descent;Learning rate;Regularization
classify|Classification|920,950|mlbasics|Predicting which group something belongs to.|Spam filters, diagnoses and much of applied machine learning.|Logistic regression;Decision boundaries;Nearest neighbors;Naive Bayes;Class imbalance
evaluate|Overfitting and evaluation|750,950|regression,classify|Telling a model that has learned from one that has memorized.|The most important idea in the realm, and the most often skipped.|Bias and variance;Cross-validation;Precision and recall;Data leakage;Baselines
forests|Decision trees and forests|1060,860|classify,trees|Many simple yes-or-no trees voting together.|Often still the best choice for data in tables.|Splitting on a feature;Information gain;Bagging;Random forests;Gradient boosting
cluster|Clustering and embeddings|900,820|classify|Finding groups and nearness in data that has no labels.|Embeddings run search, recommendations and language models.|k-means;Hierarchical clustering;PCA;Vector similarity;Choosing k`},

{ id:'dl', name:'Deep learning', color:'#b5402a', label:[790,560], emblem:['mountain',980,300],
  links:[['Karpathy’s Neural Networks: Zero to Hero','https://karpathy.ai/zero-to-hero.html'],['The Illustrated Transformer','https://jalammar.github.io/illustrated-transformer/']],
  places:`
nn|Neural networks|760,730|evaluate|Layers of small sums and bends that together can fit almost anything.|Regression stacked many times over, then trained in the same way.|A single neuron;Layers;Activation functions;Forward pass;Softmax
backprop|Backpropagation|640,650|nn,calculus|Working out how much each weight was to blame for the error.|The chain rule run backward. It makes training possible at all.|Computation graph;Chain rule;Stochastic gradient descent;Vanishing gradients;Writing it by hand
cnn|Vision and convolutions|920,650|backprop,gpu|Networks that slide small pattern finders across an image.|Set off the deep learning boom in 2012.|Filters;Pooling;Feature maps;Data augmentation;Transfer learning
rl|Reinforcement learning|1030,530|backprop,probability|Learning by trial, error and reward.|Beat the world’s best Go players, and helps tune chat models.|Agent and environment;Reward;Explore or exploit;Q-learning;Policy gradients
transformers|Attention and transformers|670,460|backprop,linalg|Letting every word look at every other word and decide what matters.|The design behind nearly all current language models.|Tokens;Embeddings;Query, key, value;Multiple heads;Position;Residual connections
llm|Large language models|830,390|transformers,gpu,cluster|Transformers trained on enormous text to predict the next token.|A meeting point of language, hardware, data and distributed systems.|Pretraining;Fine-tuning;Prompting;Retrieval;Hallucination;Evaluating a model`},

{ id:'dist', name:'Distributed systems', color:'#4a5aa8', label:[2275,560], emblem:['beacons',1990,500],
  links:[['MIT’s distributed systems course','https://pdos.csail.mit.edu/6.824/']],
  places:`
rpc|Remote calls and failure|2180,750|http,sockets|Calling a function on another machine that may never answer.|Partial failure is what separates this realm from ordinary programming.|Timeouts;Retries;Idempotence;Exactly once is hard;Clocks disagree
queues|Queues and streams|2040,670|rpc,stackq|Passing work between services through a buffer that outlives them.|Lets one part of a system break without taking the rest with it.|Producers and consumers;Acknowledgment;Ordering;Logs such as Kafka;Back pressure
replication|Replication|2320,690|rpc,txn|Keeping the same data on several machines.|How services survive a dead server, and why reads can be stale.|Leader and followers;Failover;Replication lag;Quorums;Conflicts
cap|Consistency and CAP|2180,460|replication|When the network splits, choose between being right and being available.|Explains the fine print of every modern database.|Strong and eventual consistency;Partitions;CAP theorem;Choosing per feature
sharding|Partitioning|2430,590|replication,hash|Splitting data across machines when it no longer fits on one.|The step from a big database to a very big one.|Partition keys;Consistent hashing;Hot spots;Rebalancing;Queries across shards
consensus|Consensus|2280,350|cap|Getting machines to agree, even when some of them crash.|The careful core of every reliable cluster.|Majorities;Leader election;Replicated logs;Raft;Paxos
bigdata|Big data processing|2440,430|sharding,functional|Sending the computation to the data, in parallel.|Map and reduce from functional programming, stretched over a warehouse.|MapReduce;Shuffle;Spark;Batch or streaming;Data pipelines
cloud|Cloud and scale|2570,700|vms,cdn,sharding|Renting computers by the second, and designing for growth and failure.|Where operating systems, networks and databases meet as one product.|Scaling up or out;Kubernetes;Serverless;Monitoring;Cost;System design practice`},

{ id:'gfx', name:'Graphics', color:'#6f8f4e', label:[330,905], emblem:['pavilion',545,870],
  links:[['Ray Tracing in One Weekend','https://raytracing.github.io/'],['Red Blob Games, interactive explanations','https://www.redblobgames.com/']],
  places:`
raster|Pixels and drawing|430,1030|encoding,linalg|Turning lines and triangles into colored dots.|The last step of everything you have ever seen on a screen.|Coordinate systems;Drawing a line;Filling a triangle;Antialiasing;Depth buffer
transforms|Moving in 3D|260,1010|linalg|Using matrices to move, turn and project a scene onto a flat screen.|Linear algebra you can see. Robotics uses the same mathematics.|Translate, rotate, scale;Homogeneous coordinates;Camera;Perspective;Quaternions
shading|Light and shading|400,790|transforms,raster|Deciding how bright each point is, given light, surface and eye.|The difference between a flat shape and a solid one.|Surface normals;Diffuse and specular;Textures;Shadows;Physically based materials
raytrace|Ray tracing|240,760|shading,recursion|Following light backward from the eye into the scene.|A beautiful first big project, in a few hundred lines.|Rays;Hitting a sphere;Reflection and refraction;Sampling;Bounding volumes
shaders|Shaders|460,660|shading,gpu|Small programs that the GPU runs for every point and pixel.|Your own code on thousands of cores at once.|Vertex shaders;Fragment shaders;Uniforms;Noise;Post-processing
engine|Game loops and engines|280,620|shaders,oop|Input, physics and drawing, sixty times a second.|Nearly every realm in a single program.|The game loop;Delta time;Collision;Entities and components;Picking an engine`},

{ id:'quant', name:'Quantum computing', color:'#4f8a86', label:[370,335], emblem:['stones',560,250],
  links:[['Quantum Country, an essay that helps you remember','https://quantum.country/qcvc']],
  places:`
qubits|Qubits|420,430|linalg,probability,gates|Bits that can hold a blend of zero and one until you look.|Linear algebra and probability, made physical.|State vectors;Superposition;Measurement;The Bloch sphere;Entanglement
qgates|Quantum gates|270,410|qubits|Reversible rotations that steer qubits toward an answer.|Logic gates again, under stranger rules.|Hadamard;Pauli gates;CNOT;Circuits;No cloning
qalgo|Quantum algorithms|420,220|qgates,pnp|Making wrong answers cancel out and right ones add up.|Shor’s algorithm would break much of today’s public-key cryptography.|Interference;Grover’s search;Quantum Fourier transform;Shor’s algorithm;Where there is no speedup
qerror|Quantum error correction|250,250|qgates,infotheory|Protecting fragile qubits by spreading one across many.|The obstacle between today’s machines and useful ones.|Noise and decoherence;Repetition codes;Surface codes;Logical and physical qubits`}
];

const PLACES = {};
for (const r of REALMS) r.places = r.places.trim().split('\n').map(l => {
  const [id, name, xy, needs, gist, fit, basics] = l.split('|'), [x, y] = xy.split(',').map(Number);
  return PLACES[id] = { id, name, x, y, needs: needs ? needs.split(',') : [], gist, fit, basics: basics.split(';'), realm: r, opens: [] };
});
for (const p of Object.values(PLACES)) for (const n of p.needs) PLACES[n].opens.push(p.id);
