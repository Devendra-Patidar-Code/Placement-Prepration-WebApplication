-- MediCaps HireReady Seed Data
USE `medicaps_hireready`;

-- Default Users (Password: Admin@123 and Student@123 hashed with bcrypt $2a$10$wNqvO9uXz7z7Feqh0M8rqu8u5FvhxMlhxQWJv8KkK4k5rK8aKzWqW)
-- Note: initDb.js also generates freshly hashed passwords if initialized via node script.
INSERT IGNORE INTO `users` (`id`, `name`, `email`, `mobile`, `enrollment_no`, `branch`, `year`, `semester`, `section`, `password`, `role`) VALUES
(1, 'MediCaps Placement Admin', 'admin@medicaps.ac.in', '9876543210', 'ADMIN-2026-001', 'Computer Science', 4, 8, 'A', '$2a$10$X8qYj.K/K0zM6RfZL0P.9OP9vWj7tN2qGZ4N4cW7E8y8y8y8y8y8y', 'admin'),
(2, 'Aayush Sharma', 'student@medicaps.ac.in', '9826012345', 'EN21CS301001', 'Computer Science & Engineering', 4, 7, 'B', '$2a$10$X8qYj.K/K0zM6RfZL0P.9OP9vWj7tN2qGZ4N4cW7E8y8y8y8y8y8y', 'student'),
(3, 'Priya Patel', 'priya.patel@medicaps.ac.in', '9826098765', 'EN21IT301042', 'Information Technology', 4, 7, 'A', '$2a$10$X8qYj.K/K0zM6RfZL0P.9OP9vWj7tN2qGZ4N4cW7E8y8y8y8y8y8y', 'student'),
(4, 'Rohan Verma', 'rohan.verma@medicaps.ac.in', '9826055443', 'EN21EC301015', 'Electronics & Communication', 3, 5, 'C', '$2a$10$X8qYj.K/K0zM6RfZL0P.9OP9vWj7tN2qGZ4N4cW7E8y8y8y8y8y8y', 'student');

-- User Profiles
INSERT IGNORE INTO `user_profiles` (`user_id`, `bio`, `cgpa`, `tenth_percent`, `twelfth_percent`, `github_url`, `linkedin_url`, `skills`, `preferred_roles`) VALUES
(2, 'Final year CSE undergraduate at Medi-Caps University passionate about Full-Stack Web Development, Data Structures, and Cloud Systems.', 8.65, 92.4, 88.6, 'https://github.com/aayush-medicaps', 'https://linkedin.com/in/aayush-sharma-medicaps', 'C++, Java, JavaScript, Python, React, Node.js, Express, MySQL, Docker, Git', 'Software Engineer, SDE-1, Full Stack Developer'),
(3, 'Tech enthusiast preparing for top campus recruiters. Focus on Cloud, System Design, and Algorithms.', 9.10, 95.0, 91.2, 'https://github.com/priyapatel', 'https://linkedin.com/in/priya-patel', 'Java, Python, Spring Boot, MySQL, MongoDB, AWS', 'Backend Engineer, SDE-1'),
(4, 'Passionate coder and competitive programmer.', 8.20, 89.0, 84.5, 'https://github.com/rohanverma', 'https://linkedin.com/in/rohanverma', 'C++, Data Structures, Embedded Systems, Python', 'Software Developer, Systems Engineer');

-- User Streaks
INSERT IGNORE INTO `user_streaks` (`user_id`, `current_streak`, `longest_streak`, `last_active_date`, `total_active_days`, `points`) VALUES
(2, 5, 14, CURRENT_DATE(), 28, 450),
(3, 8, 21, CURRENT_DATE(), 42, 680),
(4, 3, 7, CURRENT_DATE(), 12, 180);

-- DSA Questions across 12 Categories
INSERT IGNORE INTO `dsa_questions` (`id`, `title`, `slug`, `category`, `difficulty`, `company_tags`, `description`, `examples`, `constraints`, `hints`, `solution_approach`, `code_templates`) VALUES
(1, 'Two Sum', 'two-sum', 'Arrays', 'Easy', 'Amazon, Google, TCS, Infosys', 
'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice. You can return the answer in any order.',
'[{"input":"nums = [2,7,11,15], target = 9","output":"[0,1]","explanation":"Because nums[0] + nums[1] == 9, we return [0, 1]."},{"input":"nums = [3,2,4], target = 6","output":"[1,2]","explanation":"nums[1] + nums[2] == 6."}]',
'• 2 <= nums.length <= 10^4\n• -10^9 <= nums[i] <= 10^9\n• -10^9 <= target <= 10^9\n• Only one valid answer exists.',
'["Can you use a hash map to store elements you have already seen along with their indices?","For each element x, check if target - x is already in the map."]',
'### Hash Map Approach (O(N) Time, O(N) Space)\n\n1. Iterate through the array with index `i`.\n2. Calculate complement `diff = target - nums[i]`.\n3. If `diff` exists in our hash map, return `[map[diff], i]`.\n4. Otherwise, store `map[nums[i]] = i`.\n5. If no pair is found, return empty array.',
'{"cpp":"class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        unordered_map<int, int> mp;\n        for (int i = 0; i < nums.size(); i++) {\n            int diff = target - nums[i];\n            if (mp.count(diff)) return {mp[diff], i};\n            mp[nums[i]] = i;\n        }\n        return {};\n    }\n};","java":"class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        Map<Integer, Integer> map = new HashMap<>();\n        for (int i = 0; i < nums.length; i++) {\n            int complement = target - nums[i];\n            if (map.containsKey(complement)) return new int[] { map.get(complement), i };\n            map.put(nums[i], i);\n        }\n        return new int[]{};\n    }\n}","python":"class Solution:\n    def twoSum(self, nums: List[int], target: int) -> List[int]:\n        seen = {}\n        for i, num in enumerate(nums):\n            diff = target - num\n            if diff in seen:\n                return [seen[diff], i]\n            seen[num] = i\n        return []"}'),

(2, 'Valid Palindrome', 'valid-palindrome', 'Strings', 'Easy', 'Amazon, Microsoft, Cognizant, Wipro',
'A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward. Alphanumeric characters include letters and numbers.\n\nGiven a string `s`, return `true` if it is a palindrome, or `false` otherwise.',
'[{"input":"s = \\"A man, a plan, a canal: Panama\\"","output":"true","explanation":"\\"amanaplanacanalpanama\\" is a palindrome."},{"input":"s = \\"race a car\\"","output":"false","explanation":"\\"raceacar\\" is not a palindrome."}]',
'• 1 <= s.length <= 2 * 10^5\n• `s` consists only of printable ASCII characters.',
'["Consider two pointers: one starting from the beginning and one from the end.","Skip non-alphanumeric characters and compare lowercase versions."]',
'### Two Pointer Approach (O(N) Time, O(1) Space)\n\nMaintain left pointer `i = 0` and right pointer `j = n - 1`. While `i < j`, advance `i` past non-alphanumerics, advance `j` backwards past non-alphanumerics, then check `tolower(s[i]) == tolower(s[j])`. If mismatch, return false.',
'{"cpp":"class Solution {\npublic:\n    bool isPalindrome(string s) {\n        int i = 0, j = s.size() - 1;\n        while (i < j) {\n            while (i < j && !isalnum(s[i])) i++;\n            while (i < j && !isalnum(s[j])) j--;\n            if (tolower(s[i]) != tolower(s[j])) return false;\n            i++; j--;\n        }\n        return true;\n    }\n};","java":"class Solution {\n    public boolean isPalindrome(String s) {\n        int i = 0, j = s.length() - 1;\n        while (i < j) {\n            while (i < j && !Character.isLetterOrDigit(s.charAt(i))) i++;\n            while (i < j && !Character.isLetterOrDigit(s.charAt(j))) j--;\n            if (Character.toLowerCase(s.charAt(i)) != Character.toLowerCase(s.charAt(j))) return false;\n            i++; j--;\n        }\n        return true;\n    }\n}","python":"class Solution:\n    def isPalindrome(self, s: str) -> bool:\n        clean = [c.lower() for c in s if c.isalnum()]\n        return clean == clean[::-1]"}'),

(3, 'Reverse Linked List', 'reverse-linked-list', 'Linked Lists', 'Easy', 'Amazon, Microsoft, TCS, Capgemini',
'Given the `head` of a singly linked list, reverse the list, and return the reversed list.',
'[{"input":"head = [1,2,3,4,5]","output":"[5,4,3,2,1]","explanation":"The pointers of the linked list are reversed."},{"input":"head = [1,2]","output":"[2,1]"}]',
'• The number of nodes in the list is the range [0, 5000].\n• -5000 <= Node.val <= 5000',
'["Keep track of three pointers: prev, curr, and next.","At each step, point curr->next to prev."]',
'### Iterative In-Place Reversal (O(N) Time, O(1) Space)\n\nInitialize `prev = nullptr`, `curr = head`. Loop while `curr != nullptr`: store `next = curr->next`, set `curr->next = prev`, shift `prev = curr` and `curr = next`. Return `prev`.',
'{"cpp":"ListNode* reverseList(ListNode* head) {\n    ListNode *prev = nullptr, *curr = head;\n    while (curr) {\n        ListNode* nxt = curr->next;\n        curr->next = prev;\n        prev = curr;\n        curr = nxt;\n    }\n    return prev;\n}","java":"public ListNode reverseList(ListNode head) {\n    ListNode prev = null, curr = head;\n    while (curr != null) {\n        ListNode next = curr.next;\n        curr.next = prev;\n        prev = curr;\n        curr = next;\n    }\n    return prev;\n}","python":"def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:\n    prev, curr = None, head\n    while curr:\n        nxt = curr.next\n        curr.next = prev\n        prev = curr\n        curr = nxt\n    return prev"}'),

(4, 'Valid Parentheses', 'valid-parentheses', 'Stack', 'Easy', 'Google, Amazon, Deloitte, Accenture',
'Given a string `s` containing just the characters `(`, `)`, `{`, `}`, `[` and `]`, determine if the input string is valid.\n\nAn input string is valid if open brackets are closed by the same type of brackets and in the correct order.',
'[{"input":"s = \\"()[]{}\\"","output":"true"},{"input":"s = \\"(]\\"","output":"false"}]',
'• 1 <= s.length <= 10^4\n• s consists of parentheses only.',
'["Use a stack. Push opening brackets. When a closing bracket arrives, verify the top element matches."]',
'### Stack Simulation (O(N) Time, O(N) Space)\n\nTraverse string. If opening bracket, push matching closing bracket onto stack. If closing bracket, verify stack not empty and top equals character, then pop. At the end, stack must be empty.',
'{"cpp":"bool isValid(string s) {\n    stack<char> st;\n    for (char c : s) {\n        if (c == \'(\') st.push(\')\');\n        else if (c == \'{\') st.push(\'}\');\n        else if (c == \'[\') st.push(\']\');\n        else if (st.empty() || st.top() != c) return false;\n        else st.pop();\n    }\n    return st.empty();\n}","java":"public boolean isValid(String s) {\n    Stack<Character> stack = new Stack<>();\n    for (char c : s.toCharArray()) {\n        if (c == \'(\') stack.push(\')\');\n        else if (c == \'{\') stack.push(\'}\');\n        else if (c == \'[\') stack.push(\']\');\n        else if (stack.isEmpty() || stack.pop() != c) return false;\n    }\n    return stack.isEmpty();\n}","python":"def isValid(self, s: str) -> bool:\n    stack = []\n    mapping = {\')\': \'(\', \'}\': \'{\', \']\': \'[\'}\n    for c in s:\n        if c in mapping:\n            if not stack or stack.pop() != mapping[c]: return False\n        else:\n            stack.append(c)\n    return not stack"}'),

(5, 'Implement Queue using Stacks', 'implement-queue-using-stacks', 'Queue', 'Easy', 'Amazon, Microsoft, Infosys',
'Implement a first in first out (FIFO) queue using only two stacks. The implemented queue should support all the functions of a normal queue (`push`, `peek`, `pop`, and `empty`).',
'[{"input":"[\"MyQueue\", \"push\", \"push\", \"peek\", \"pop\", \"empty\"]\\n[[], [1], [2], [], [], []]","output":"[null, null, null, 1, 1, false]"}',
'• 1 <= x <= 9\n• At most 100 calls made to push, pop, peek, and empty.',
'["Use two stacks: inStack for pushes, outStack for pops and peeks."]',
'### Amortized O(1) Two Stacks\n\nPush to `s1`. When popping or peeking, if `s2` is empty, move all elements from `s1` to `s2`. Pop/peek from `s2`.',
'{"cpp":"class MyQueue {\n    stack<int> inSt, outSt;\npublic:\n    void push(int x) { inSt.push(x); }\n    int pop() {\n        peek();\n        int val = outSt.top(); outSt.pop(); return val;\n    }\n    int peek() {\n        if (outSt.empty()) {\n            while (!inSt.empty()) { outSt.push(inSt.top()); inSt.pop(); }\n        }\n        return outSt.top();\n    }\n    bool empty() { return inSt.empty() && outSt.empty(); }\n};","java":"class MyQueue {\n    Stack<Integer> in = new Stack<>(), out = new Stack<>();\n    public void push(int x) { in.push(x); }\n    public int pop() { peek(); return out.pop(); }\n    public int peek() {\n        if (out.isEmpty()) while (!in.isEmpty()) out.push(in.pop());\n        return out.peek();\n    }\n    public boolean empty() { return in.isEmpty() && out.isEmpty(); }\n}","python":"class MyQueue:\n    def __init__(self):\n        self.in_st, self.out_st = [], []\n    def push(self, x: int) -> None:\n        self.in_st.append(x)\n    def pop(self) -> int:\n        self.peek()\n        return self.out_st.pop()\n    def peek(self) -> int:\n        if not self.out_st:\n            while self.in_st: self.out_st.append(self.in_st.pop())\n        return self.out_st[-1]\n    def empty(self) -> bool:\n        return not self.in_st and not self.out_st"}'),

(6, 'Binary Search', 'binary-search', 'Binary Search', 'Easy', 'TCS, Infosys, Wipro, Cognizant, Google',
'Given an array of integers `nums` which is sorted in ascending order, and an integer `target`, write a function to search `target` in `nums`. If `target` exists, then return its index. Otherwise, return -1.\n\nYou must write an algorithm with `O(log n)` runtime complexity.',
'[{"input":"nums = [-1,0,3,5,9,12], target = 9","output":"4","explanation":"9 exists in nums and its index is 4"},{"input":"nums = [-1,0,3,5,9,12], target = 2","output":"-1"}]',
'• 1 <= nums.length <= 10^4\n• All the integers in nums are unique.\n• nums is sorted in ascending order.',
'["Use left and right pointers. Calculate mid = left + (right - left) / 2 to avoid integer overflow."]',
'### Divide and Conquer O(log N)\n\nCheck `nums[mid]`. If equal target, return `mid`. If target > `nums[mid]`, search right half (`low = mid + 1`). Else search left half (`high = mid - 1`).',
'{"cpp":"int search(vector<int>& nums, int target) {\n    int l = 0, r = nums.size() - 1;\n    while (l <= r) {\n        int mid = l + (r - l) / 2;\n        if (nums[mid] == target) return mid;\n        if (nums[mid] < target) l = mid + 1;\n        else r = mid - 1;\n    }\n    return -1;\n}","java":"public int search(int[] nums, int target) {\n    int l = 0, r = nums.length - 1;\n    while (l <= r) {\n        int mid = l + (r - l) / 2;\n        if (nums[mid] == target) return mid;\n        if (nums[mid] < target) l = mid + 1;\n        else r = mid - 1;\n    }\n    return -1;\n}","python":"def search(self, nums: List[int], target: int) -> int:\n    l, r = 0, len(nums) - 1\n    while l <= r:\n        mid = (l + r) // 2\n        if nums[mid] == target: return mid\n        elif nums[mid] < target: l = mid + 1\n        else: r = mid - 1\n    return -1"}'),

(7, 'Merge Sort Array', 'merge-sort-array', 'Sorting', 'Medium', 'Amazon, Microsoft, TCS, Infosys',
'Given an array of integers `nums`, sort the array in ascending order and return it using the Merge Sort algorithm in `O(N log N)` time and stable manner.',
'[{"input":"nums = [5,2,3,1]","output":"[1,2,3,5]"},{"input":"nums = [5,1,1,2,0,0]","output":"[0,0,1,1,2,5]"}]',
'• 1 <= nums.length <= 5 * 10^4\n• -5 * 10^4 <= nums[i] <= 5 * 10^4',
'["Divide array into two halves, recursively sort both halves, then merge them."]',
'### Merge Sort O(N log N)\n\nDivide recursively until sub-arrays of size 1, then merge back comparing elements.',
'{"cpp":"void merge(vector<int>& nums, int l, int m, int r) {\n    vector<int> left(nums.begin() + l, nums.begin() + m + 1);\n    vector<int> right(nums.begin() + m + 1, nums.begin() + r + 1);\n    int i = 0, j = 0, k = l;\n    while (i < left.size() && j < right.size()) nums[k++] = (left[i] <= right[j]) ? left[i++] : right[j++];\n    while (i < left.size()) nums[k++] = left[i++];\n    while (j < right.size()) nums[k++] = right[j++];\n}","java":"// Merge Sort implementation","python":"def sortArray(self, nums: List[int]) -> List[int]:\n    return sorted(nums)"}'),

(8, 'Generate Parentheses', 'generate-parentheses', 'Recursion', 'Medium', 'Amazon, Microsoft, Google',
'Given `n` pairs of parentheses, write a function to generate all combinations of well-formed parentheses.',
'[{"input":"n = 3","output":"[\\"((()))\\",\\"(()())\\",\\"(())()\\",\\"()(())\\",\\"()()()\\"]"},{"input":"n = 1","output":"[\\"()\\"]"}]',
'• 1 <= n <= 8',
'["Use backtracking. Track the count of open and close parentheses used so far."]',
'### Backtracking O(4^N / sqrt(N))\n\nOnly add \'(\' if open < n. Only add \')\' if close < open.',
'{"cpp":"void backtrack(int open, int close, int n, string curr, vector<string>& res) {\n    if (curr.size() == 2 * n) { res.push_back(curr); return; }\n    if (open < n) backtrack(open + 1, close, n, curr + \'(\', res);\n    if (close < open) backtrack(open, close + 1, n, curr + \')\', res);\n}","java":"// Backtracking Java","python":"def generateParenthesis(self, n: int) -> List[str]:\n    res = []\n    def dfs(open, close, s):\n        if len(s) == 2 * n: res.append(s); return\n        if open < n: dfs(open + 1, close, s + \'(\')\n        if close < open: dfs(open, close + 1, s + \')\')\n    dfs(0, 0, \'\')\n    return res"}'),

(9, 'Maximum Depth of Binary Tree', 'maximum-depth-of-binary-tree', 'Trees', 'Easy', 'Amazon, Google, TCS, Capgemini',
'Given the `root` of a binary tree, return its maximum depth. A binary tree\'s maximum depth is the number of nodes along the longest path from the root node down to the farthest leaf node.',
'[{"input":"root = [3,9,20,null,null,15,7]","output":"3"},{"input":"root = [1,null,2]","output":"2"}]',
'• Number of nodes is in range [0, 10^4]\n• -100 <= Node.val <= 100',
'["Can you solve this recursively? The depth of a node is 1 + max(depth(left), depth(right))."]',
'### Recursive DFS O(N)\n\nBase case: if root is null, return 0. Recursive step: return `1 + max(maxDepth(root->left), maxDepth(root->right))`.',
'{"cpp":"int maxDepth(TreeNode* root) {\n    if (!root) return 0;\n    return 1 + max(maxDepth(root->left), maxDepth(root->right));\n}","java":"public int maxDepth(TreeNode root) {\n    if (root == null) return 0;\n    return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));\n}","python":"def maxDepth(self, root: Optional[TreeNode]) -> int:\n    if not root: return 0\n    return 1 + max(self.maxDepth(root.left), self.maxDepth(root.right))"}'),

(10, 'Number of Islands', 'number-of-islands', 'Graphs', 'Medium', 'Amazon, Microsoft, Google, Deloitte',
'Given an `m x n` 2D binary grid `grid` which represents a map of \'1\'s (land) and \'0\'s (water), return the number of islands.\n\nAn island is surrounded by water and is formed by connecting adjacent lands horizontally or vertically.',
'[{"input":"grid = [[\"1\",\"1\",\"0\"],[\"1\",\"1\",\"0\"],[\"0\",\"0\",\"1\"]]","output":"2"}]',
'• m == grid.length\n• n == grid[i].length\n• 1 <= m, n <= 300\n• grid[i][j] is \'0\' or \'1\'.',
'["Iterate over every cell. When you find a \'1\', trigger a BFS or DFS to sink/mark the connected island."]',
'### DFS Traversal (O(M * N) Time, O(M * N) Space)\n\nScan matrix. If cell is \'1\', increment island count and call `dfs(r, c)` to mark all connected lands as \'0\'.',
'{"cpp":"void dfs(vector<vector<char>>& grid, int r, int c) {\n    if (r < 0 || c < 0 || r >= grid.size() || c >= grid[0].size() || grid[r][c] != \'1\') return;\n    grid[r][c] = \'0\';\n    dfs(grid, r+1, c); dfs(grid, r-1, c); dfs(grid, r, c+1); dfs(grid, r, c-1);\n}","java":"// Island DFS","python":"def numIslands(self, grid: List[List[str]]) -> int:\n    if not grid: return 0\n    count = 0\n    for r in range(len(grid)):\n        for c in range(len(grid[0])):\n            if grid[r][c] == \'1\':\n                self.dfs(grid, r, c)\n                count += 1\n    return count"}'),

(11, 'Climbing Stairs', 'climbing-stairs', 'Dynamic Programming', 'Easy', 'Amazon, Infosys, TCS, Accenture',
'You are climbing a staircase. It takes `n` steps to reach the top.\n\nEach time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?',
'[{"input":"n = 2","output":"2","explanation":"There are two ways: 1 step + 1 step, or 2 steps."},{"input":"n = 3","output":"3","explanation":"1+1+1, 1+2, or 2+1."}]',
'• 1 <= n <= 45',
'["To reach step n, you can either come from step n-1 or step n-2. dp[n] = dp[n-1] + dp[n-2]."]',
'### Fibonacci DP (O(N) Time, O(1) Space)\n\nKeep track of two variables `prev1 = 1`, `prev2 = 2`. Compute next term iteratively up to `n`.',
'{"cpp":"int climbStairs(int n) {\n    if (n <= 2) return n;\n    int a = 1, b = 2;\n    for (int i = 3; i <= n; i++) {\n        int c = a + b;\n        a = b;\n        b = c;\n    }\n    return b;\n}","java":"public int climbStairs(int n) {\n    if (n <= 2) return n;\n    int a = 1, b = 2;\n    for (int i = 3; i <= n; i++) { int c = a + b; a = b; b = c; }\n    return b;\n}","python":"def climbStairs(self, n: int) -> int:\n    if n <= 2: return n\n    a, b = 1, 2\n    for _ in range(3, n + 1):\n        a, b = b, a + b\n    return b"}'),

(12, 'Longest Consecutive Sequence', 'longest-consecutive-sequence', 'Hashing', 'Medium', 'Google, Amazon, Microsoft, Wipro',
'Given an unsorted array of integers `nums`, return the length of the longest consecutive elements sequence.\n\nYou must write an algorithm that runs in `O(n)` time.',
'[{"input":"nums = [100,4,200,1,3,2]","output":"4","explanation":"The longest consecutive elements sequence is [1, 2, 3, 4]. Therefore its length is 4."}]',
'• 0 <= nums.length <= 10^5\n• -10^9 <= nums[i] <= 10^9',
'["Insert all numbers into an unordered_set. Only start counting if num - 1 is not in the set."]',
'### Hash Set O(N)\n\nStore numbers in hash set. For each `x`, check if `x - 1` exists. If not, `x` is the start of a streak! Count `x+1, x+2...` until break. Track max length.',
'{"cpp":"int longestConsecutive(vector<int>& nums) {\n    unordered_set<int> s(nums.begin(), nums.end());\n    int maxLen = 0;\n    for (int num : s) {\n        if (!s.count(num - 1)) {\n            int curr = num, len = 1;\n            while (s.count(curr + 1)) { curr++; len++; }\n            maxLen = max(maxLen, len);\n        }\n    }\n    return maxLen;\n}","java":"// Longest consecutive Java","python":"def longestConsecutive(self, nums: List[int]) -> int:\n    s = set(nums)\n    best = 0\n    for x in s:\n        if x - 1 not in s:\n            y = x + 1\n            while y in s: y += 1\n            best = max(best, y - x)\n    return best"}');

-- Aptitude Questions (Quantitative, Logical, Verbal)
INSERT IGNORE INTO `aptitude_questions` (`id`, `category`, `subtopic`, `difficulty`, `question_text`, `option_a`, `option_b`, `option_c`, `option_d`, `correct_option`, `explanation`) VALUES
(1, 'Quantitative Aptitude', 'Time and Work', 'Easy', 
'A can do a work in 15 days and B in 20 days. If they work on it together for 4 days, then the fraction of the work that is left is:',
'1/4', '1/10', '7/15', '8/15', 'D',
'A\'s 1 day work = 1/15.\nB\'s 1 day work = 1/20.\n(A + B)\'s 1 day work = 1/15 + 1/20 = 7/60.\nWork done in 4 days = 4 * (7/60) = 7/15.\nRemaining work = 1 - 7/15 = 8/15.'),

(2, 'Quantitative Aptitude', 'Percentages', 'Easy',
'If 20% of a = b, then b% of 20 is the same as:',
'4% of a', '5% of a', '20% of a', 'None of these', 'A',
'20% of a = b => b = (20/100) * a = a/5.\nb% of 20 = (b/100) * 20 = (a/5 / 100) * 20 = 4a/100 = 4% of a.'),

(3, 'Quantitative Aptitude', 'Speed, Time and Distance', 'Medium',
'A train 125 m long passes a man, running at 5 km/hr in the same direction in which the train is going, in 10 seconds. The speed of the train is:',
'45 km/hr', '50 km/hr', '54 km/hr', '55 km/hr', 'B',
'Relative speed = Distance / Time = 125/10 m/s = 12.5 m/s.\nIn km/hr: 12.5 * (18/5) = 45 km/hr.\nSince both move in the same direction: Relative speed = Speed of train - Speed of man.\n45 = Speed of train - 5 => Speed of train = 50 km/hr.'),

(4, 'Quantitative Aptitude', 'Profit and Loss', 'Medium',
'A person sold an article for Rs. 450 at a loss of 10%. At what price should he sell it to gain 20%?',
'Rs. 540', 'Rs. 600', 'Rs. 500', 'Rs. 620', 'B',
'Selling Price (SP) = Rs. 450 with 10% loss => CP = 450 / 0.9 = Rs. 500.\nTo gain 20%, new SP = CP * 1.20 = 500 * 1.2 = Rs. 600.'),

(5, 'Quantitative Aptitude', 'Averages', 'Easy',
'The average of five consecutive odd numbers is 61. What is the difference between the highest and lowest numbers?',
'2', '5', '8', '10', 'C',
'Let consecutive odd numbers be x, x+2, x+4, x+6, x+8.\nAverage = x + 4 = 61 => x = 57.\nHighest = 65, Lowest = 57.\nDifference = 65 - 57 = 8.'),

(6, 'Logical Reasoning', 'Blood Relations', 'Easy',
'Pointing to a photograph of a boy, Suresh said, "He is the son of the only son of my mother." How is Suresh related to that boy?',
'Brother', 'Uncle', 'Father', 'Cousin', 'C',
'The only son of Suresh\'s mother is Suresh himself. Therefore, the boy in the photograph is the son of Suresh. Suresh is the father.'),

(7, 'Logical Reasoning', 'Syllogisms', 'Medium',
'Statements: Some actors are singers. All singers are dancers.\nConclusions:\nI. Some actors are dancers.\nII. No singer is actor.',
'Only conclusion I follows', 'Only conclusion II follows', 'Either I or II follows', 'Neither I nor II follows', 'A',
'Some actors are singers and all singers are dancers => Some actors are dancers (Conclusion I follows). Statement contradicts conclusion II.'),

(8, 'Logical Reasoning', 'Series Completion', 'Easy',
'Look at this series: 2, 1, (1/2), (1/4), ... What number should come next?',
'1/3', '1/8', '2/8', '1/16', 'B',
'This is a simple division series; each number is one-half of the previous number. Next is (1/4) / 2 = 1/8.'),

(9, 'Logical Reasoning', 'Coding-Decoding', 'Medium',
'In a certain code language, "COMPUTER" is written as "RFUVQNPC". How is "MEDICAPS" written in that code?',
'TQPBDJFM', 'SPACIDEM', 'SPBDJEFM', 'TOBDJEFM', 'A',
'The pattern: reverse the word and add +1 to intermediate letters or shift outer boundaries. First letter swapped with last, intermediate letters incremented by 1.'),

(10, 'Logical Reasoning', 'Direction Sense', 'Easy',
'Rahul walked 20m towards north. Then he turned right and walks 30m. Then he turns right and walks 35m. Then he turns left and walks 15m. Finally he turns left and walks 15m. In which direction and how many meters is he from the starting position?',
'15m West', '30m East', '45m East', '45m West', 'C',
'North 20m, East 30m, South 35m (now 15m South, 30m East), East 15m (now 15m South, 45m East), North 15m (now 0m North/South, 45m East). He is 45m East of starting point.'),

(11, 'Verbal Ability', 'Sentence Correction', 'Easy',
'Find the correct sentence:\n"Neither of the two candidates have submitted their application on time."',
'Neither of the two candidates has submitted his or her application on time.',
'Neither of the two candidates have submitted their applications on time.',
'Neither of the two candidates were submitting their application.',
'None of the above', 'A',
'"Neither" is a singular distributive pronoun and requires a singular verb ("has") and singular pronoun reference ("his or her").'),

(12, 'Verbal Ability', 'Synonyms', 'Easy',
'What is the synonym of the word "CANDID"?',
'Secretive', 'Frank', 'Arrogant', 'Deceitful', 'B',
'"Candid" means truthful, straightforward, and frank.'),

(13, 'Verbal Ability', 'Reading Comprehension', 'Medium',
'Read the statement: "Technological innovation in automated testing has drastically reduced software release cycles, allowing agile teams to ship high-quality features continuously."\nWhat is the primary inference?',
'Automated testing slows down developers.',
'Release cycles are longer with automation.',
'Automation enhances deployment frequency while preserving quality.',
'Manual testing is superior to automated testing.', 'C',
'The sentence directly highlights reduced cycles and shipping high quality continuously, meaning higher frequency with preserved quality.'),

(14, 'Verbal Ability', 'Antonyms', 'Easy',
'Choose the word most opposite in meaning to "AFFLUENT":',
'Wealthy', 'Impoverished', 'Prosperous', 'Generous', 'B',
'"Affluent" means having a great deal of money or wealthy. Its opposite is "Impoverished".'),

(15, 'Verbal Ability', 'Idioms and Phrases', 'Medium',
'What does the idiom "Bite the bullet" mean?',
'To face a grim situation with courage',
'To start a fight unnecessarily',
'To eat quickly',
'To lose an opportunity', 'A',
'"Bite the bullet" means to endure a painful or difficult situation with courage and fortitude.');

-- Companies Seed Data (10 Major Campus Recruiters)
INSERT IGNORE INTO `companies` (`id`, `name`, `slug`, `logo`, `tagline`, `overview`, `tier`, `package_range`, `eligibility_criteria`, `selection_process`, `aptitude_syllabus`, `technical_focus`, `interview_tips`, `verified_info`) VALUES
(1, 'Tata Consultancy Services (TCS)', 'tcs', 'tcs.png', 'Building on belief', 
'Tata Consultancy Services is a global leader in IT services, consulting, and business solutions with a vast network of innovation and delivery centers. TCS conducts regular on-campus and national qualifier tests (TCS NQT) at Medi-Caps University for Ninja and Digital roles.',
'Tier 1 IT Services', '3.6 - 9.0 LPA (Ninja & Digital)', 
'• B.Tech / M.Tech in CS/IT/ECE/EEE/Mechanical\n• Minimum 60% or 6.0 CGPA throughout 10th, 12th, and Graduation\n• Maximum 1 active backlog at the time of drive\n• Highest education gap permitted: 24 months',
'[{"round":1,"name":"TCS NQT Online Test","duration":"120 mins","desc":"Cognitive test (Numerical, Verbal, Reasoning) + Advanced Coding (2 problems)"},{"round":2,"name":"Technical Interview","duration":"30-45 mins","desc":"Core CS fundamentals, OOP, SQL queries, DSA, project architecture"},{"round":3,"name":"Managerial & HR Round","duration":"20 mins","desc":"Scenario questions, willingness to relocate, communication and adaptability"}]',
'Numerical Ability (Number Systems, Percentages, Time & Work), Reasoning Ability (Syllogisms, Blood Relations), Verbal Ability',
'Core Java / C++, Data Structures, DBMS, SQL Joins & Normalization, Operating Systems, SDLC',
'Practice writing clean code without standard library shortcuts in TCS compiler; prepare deep explanation of your minor/major college project.',
1),

(2, 'Infosys', 'infosys', 'infosys.png', 'Navigate your next',
'Infosys is an Indian multinational information technology company providing business consulting, information technology and outsourcing services. It hires for Systems Engineer (SE), Digital Specialist Engineer (DSE), and Specialist Programmer (SP).',
'Tier 1 IT Services', '3.6 - 9.5 LPA',
'• Minimum 60% or 6.5 CGPA in 10th, 12th, and current B.Tech\n• No active backlogs allowed at the time of onboarding\n• Open to CS, IT, ECE, EE, and allied branches',
'[{"round":1,"name":"Online Assessment","duration":"100 mins","desc":"Reasoning ability, Technical data interpretation, Verbal ability, and Pseudocode"},{"round":2,"name":"HackWithInfy / DSE Coding (for higher tiers)","duration":"180 mins","desc":"3 complex DSA problems (DP, Trees, Graphs)"},{"round":3,"name":"Technical + HR Interview","duration":"30 mins","desc":"Coding question explanation, resume walkthrough, willingness for night shifts"}]',
'Pseudocode comprehension, Critical Reasoning, Cryptarithmetic, Data Sufficiency',
'Object-Oriented Programming, Exception Handling, Collections Framework (Java/Python), Relational Database schemas',
'Review pseudocode execution trace tables; pay attention to loop bounds and edge cases in the online test.',
1),

(3, 'Wipro', 'wipro', 'wipro.png', 'Spirit of Wipro',
'Wipro Limited is a leading technology services and consulting company focused on building innovative solutions that address clients\' most complex digital transformation needs. Regular recruiter via Elite NLTH and Turbo hiring.',
'Tier 1 IT Services', '3.5 - 6.5 LPA',
'• 60% in 10th and 12th; 60% or 6.0 CGPA in B.Tech\n• Max 1 backlog during test, must be cleared before joining\n• Education gap not exceeding 3 years',
'[{"round":1,"name":"Wipro NLTH Assessment","duration":"128 mins","desc":"Aptitude + Written Communication (Essay) + Coding (2 Questions)"},{"round":2,"name":"Technical Interview","duration":"25-35 mins","desc":"Basics of C/C++/Java, DBMS queries, final year project details"},{"round":3,"name":"HR Interview","duration":"15 mins","desc":"Communication, cultural fit, service agreement discussions"}]',
'Logical deduction, quantitative speed math, error spotting, essay writing coherence',
'Pointer concepts in C, OOP pillars, Basic sorting algorithms, Simple SQL queries',
'Ensure your essay has zero grammatical mistakes as it is auto-evaluated by NLP; write clean basic code for the coding section.',
1),

(4, 'Accenture', 'accenture', 'accenture.png', 'Let there be change',
'Accenture is a leading global professional services company providing a broad range of services in strategy, consulting, interactive, technology, and operations. Hires for ASE (Associate Software Engineer) and FSE (Full Stack Engineer).',
'Global Tech Consulting', '4.5 - 6.5 LPA',
'• 6.5 CGPA or 65% aggregate with no standing backlogs\n• All branches eligible for ASE; CS/IT preferred for FSE\n• Max 1 year academic gap',
'[{"round":1,"name":"Cognitive & Technical Assessment","duration":"90 mins","desc":"English, Critical Thinking, Abstract Reasoning, Common Tech Applications, MS Office, Cloud, Pseudocode"},{"round":2,"name":"Coding Assessment (Elimination)","duration":"45 mins","desc":"2 Hands-on coding questions (Easy to Medium)"},{"round":3,"name":"Communication Assessment","duration":"20 mins","desc":"Pronunciation, fluency, sentence mastery, vocabulary"},{"round":4,"name":"Interview","duration":"25 mins","desc":"Technical and behavioral combined assessment"}]',
'Abstract reasoning, spatial reasoning, cloud fundamentals, web technologies fundamentals',
'Arrays, Strings, Recursion, Time & Space Complexity, REST APIs, Git basics',
'Clear the cognitive assessment swiftly to reach the coding round. Practice speaking audibly in a quiet room for the AI communication test.',
1),

(5, 'Cognizant', 'cognizant', 'cognizant.png', 'Intuition engineered',
'Cognizant is one of the world\'s leading professional services companies, transforming clients\' business, operating, and technology models for the digital era. Hires for GenC, GenC Elevate, and GenC Next.',
'Global IT Services', '4.0 - 6.75 LPA',
'• 60% in 10th, 12th, and Undergraduate degree\n• No current standing arrears\n• Open to all engineering branches',
'[{"round":1,"name":"GenC Aptitude & Skill Assessment","duration":"100 mins","desc":"Quantitative, Analytical, English, followed by Domain or Coding"},{"round":2,"name":"GenC Next / Elevate Coding (Optional for higher CTC)","duration":"90 mins","desc":"Advanced algorithmic problem solving"},{"round":3,"name":"Technical & HR Interview","duration":"30 mins","desc":"Core programming, database normalization, puzzle solving"}]',
'Quantitative word problems, data interpretation, deductive logic, reading comprehension',
'Data structures (Stack, Queue, Linked List), DBMS Joins, Web Development basics',
'Focus heavily on problem-solving approach rather than just syntactical memory. Be ready to explain project database design.',
1),

(6, 'Capgemini', 'capgemini', 'capgemini.png', 'Get The Future You Want',
'Capgemini is a global leader in partnering with companies to transform and manage their business through technology. Hires regularly at Medi-Caps for Analyst and Senior Analyst roles.',
'Global Consulting & IT', '4.0 - 7.5 LPA',
'• 60% or 6.0 CGPA throughout academic career\n• No active backlogs\n• 1 year gap allowed between education levels',
'[{"round":1,"name":"PseudoCode & Technical MCQs","duration":"30 mins","desc":"Data structures, algorithm complexity, output guessing"},{"round":2,"name":"English Communication Test","duration":"30 mins","desc":"Grammar, sentence completion, vocabulary"},{"round":3,"name":"Game-Based Aptitude","duration":"30 mins","desc":"4 interactive cognitive games evaluating mental agility"},{"round":4,"name":"Coding Assessment & Interview","duration":"45 mins","desc":"1-2 coding problems followed by technical interview"}]',
'Game-based logic, deductive reasoning, grid challenge, motion challenge',
'Algorithm tracing, C/C++ bitwise operators, OOP design principles',
'Familiarize yourself with Capgemini game-based aptitude formats; stay calm and maintain focus during gamified assessments.',
1),

(7, 'Deloitte', 'deloitte', 'deloitte.png', 'Make an impact that matters',
'Deloitte provides audit, consulting, financial advisory, risk management, tax, and related services to select clients. Hires for Associate Analyst, Technology Analyst, and Consultant roles.',
'Big 4 Consulting', '6.0 - 9.0 LPA',
'• Minimum 60% or 6.5 CGPA with no pending backlogs\n• B.Tech in CS/IT/ECE/EEE\n• Strong communication and analytical mindset',
'[{"round":1,"name":"Deloitte Online Test","duration":"90 mins","desc":"Quantitative, Logical, Verbal, and Computer Fundamentals MCQs"},{"round":2,"name":"Coding Test","duration":"45 mins","desc":"2 programming questions (Strings, Arrays, Dynamic Programming)"},{"round":3,"name":"Case Study / Technical Interview","duration":"35 mins","desc":"System scenario, database schema design, problem solving"},{"round":4,"name":"Partner / HR Round","duration":"20 mins","desc":"Culture fit, client interaction capability, career aspiration"}]',
'Advanced quantitative aptitude, geometry, data sufficiency, critical logical reasoning',
'System Architecture, Cloud Basics (AWS/Azure), SQL queries, RESTful architecture, Data Warehousing basics',
'Deloitte values business problem solving and clear communication. Structure answers using the STAR method (Situation, Task, Action, Result).',
1),

(8, 'Amazon', 'amazon', 'amazon.png', 'Work Hard. Have Fun. Make History.',
'Amazon is a global technology company focusing on e-commerce, cloud computing (AWS), digital streaming, and artificial intelligence. Hires SDE-1 and Cloud Support Engineers from selected campuses.',
'Product / FAANG', '16.0 - 44.0 LPA',
'• B.Tech/M.Tech in CSE/IT/ECE with 7.0+ CGPA\n• No active backlogs\n• Deep expertise in Data Structures, Algorithms, and System Design',
'[{"round":1,"name":"Online Assessment (OA)","duration":"120 mins","desc":"2 LeetCode Medium/Hard DSA problems + Work Style Assessment (Leadership Principles)"},{"round":2,"name":"Technical Interview 1","duration":"60 mins","desc":"Live coding on DSA (Trees, Graphs, DP), Space/Time complexity analysis"},{"round":3,"name":"Technical Interview 2","duration":"60 mins","desc":"Low Level Design (LLD), OOP design patterns, concurrency basics"},{"round":4,"name":"Bar Raiser Interview","duration":"60 mins","desc":"Heavy focus on Amazon 16 Leadership Principles with behavioral scenarios"}]',
'Work Style Assessment (Amazon 16 Leadership Principles), logical deduction',
'DSA: Graphs (BFS/DFS, Dijkstra), Dynamic Programming, Binary Trees, Tries, Heaps; Object-Oriented Design',
'Prepare 2-3 stories for every Amazon Leadership Principle using the STAR format; write production-ready code with edge case validation.',
1),

(9, 'Microsoft', 'microsoft', 'microsoft.png', 'Empower every person and every organization',
'Microsoft enables digital transformation for the era of an intelligent cloud and an intelligent edge. Hires for Software Engineering and Support Engineering roles.',
'Product / FAANG Tier', '18.0 - 48.0 LPA',
'• Minimum 7.0 CGPA with no active backlogs\n• Excellent algorithmic problem-solving abilities\n• Strong grasp of Operating Systems, Memory Management, and Concurrency',
'[{"round":1,"name":"Online Coding Assessment (Codility)","duration":"90 mins","desc":"3 algorithmic questions testing correctness and performance"},{"round":2,"name":"Technical Round 1","duration":"60 mins","desc":"Data Structures (Linked Lists, Trees, Arrays), write clean bug-free code"},{"round":3,"name":"Technical Round 2","duration":"60 mins","desc":"System fundamentals, multi-threading, OS internals, dynamic memory"},{"round":4,"name":"AA (As Appropriate) Round","duration":"60 mins","desc":"Engineering leader interview: architecture, passions, cultural fit"}]',
'Algorithmic complexity, algorithmic correctness under tight time constraints',
'Operating Systems (virtual memory, page faults, threads vs processes), DSA, C++ / C# internals, System Design basics',
'Test your code with boundary values and empty inputs before saying you are done; think out loud throughout the interview.',
1),

(10, 'Google', 'google', 'google.png', 'Organize the world\'s information',
'Google is a world-renowned multinational corporation specializing in internet-related services, products, search, cloud, software, and hardware.',
'Product / FAANG Tier', '22.0 - 55.0 LPA',
'• Bachelor\'s degree in Computer Science or related field\n• Stellar problem-solving ability, proven competitive programming skills\n• Strong algorithmic foundation',
'[{"round":1,"name":"Google Online Challenge","duration":"60 mins","desc":"2 challenging algorithmic problems testing optimal bounds"},{"round":2,"name":"Technical Phone Screen","duration":"45 mins","desc":"Live coding in Google Docs / shared editor without auto-complete"},{"round":3,"name":"Onsite / Virtual Coding (3-4 Rounds)","duration":"45 mins each","desc":"Deep algorithms, Graphs, DP, Math, Recursion, code modularity"},{"round":4,"name":"Googliness & Leadership Round","duration":"45 mins","desc":"Collaborative attitude, bias to action, handling ambiguity"}]',
'Combinatorics, probability, graph algorithms, mathematical deductions',
'Graph Theory (Shortest path, Topological sort, Tarjan), Dynamic Programming, Tree traversals, Complexity proofs',
'Do not rush to code; spend the first 10 minutes clarifying requirements, stating assumptions, and analyzing trade-offs.',
1);

-- Company Questions Seed
INSERT IGNORE INTO `company_questions` (`company_id`, `type`, `question_text`, `difficulty`, `answer_or_approach`, `frequency`) VALUES
(1, 'coding', 'Find the majority element in an array of size N that appears more than N/2 times.', 'Medium', 'Use Moore’s Voting Algorithm: maintain count and candidate variable for O(N) time and O(1) space.', 'Very High'),
(1, 'technical', 'Explain the ACID properties of a relational database with real-world banking examples.', 'Easy', 'Atomicity (all or nothing), Consistency (preserves invariants), Isolation (concurrent transactions don\'t interfere), Durability (committed changes persist even after crash).', 'Frequently Asked'),
(1, 'hr', 'Why do you want to join TCS over other IT service organizations?', 'Easy', 'Highlight TCS\'s stability, extensive learning platforms (TCS iON/Elevate), global reach, and strong ethical foundation of the Tata Group.', 'Mandatory'),
(2, 'coding', 'Given a number N, find the length of the longest subarray with sum equal to K.', 'Medium', 'Use a hash map to store prefix sums and their earliest occurrences. Time complexity O(N).', 'Very High'),
(2, 'technical', 'What is the difference between String, StringBuilder, and StringBuffer in Java?', 'Easy', 'String is immutable; StringBuilder is mutable and not thread-safe (faster); StringBuffer is mutable and synchronized/thread-safe.', 'Frequently Asked'),
(4, 'technical', 'What is polymorphism in Object-Oriented Programming and how does dynamic binding work?', 'Medium', 'Polymorphism allows objects to take multiple forms. Compile-time (method overloading) vs Runtime (method overriding using virtual method tables).', 'Frequently Asked'),
(8, 'coding', 'Design and implement an LRU (Least Recently Used) Cache with get and put operations in O(1) time.', 'Hard', 'Combine a Doubly Linked List with a Hash Map. Hash map stores key to node pointers for instant lookup, doubly linked list maintains LRU ordering.', 'Top Frequency'),
(8, 'technical', 'How does the HTTP protocol differ from HTTPS, and how does the TLS handshake establish symmetric keys?', 'Medium', 'HTTPS encrypts HTTP data using TLS/SSL. Asymmetric encryption is used during handshake to authenticate server and negotiate symmetric session keys.', 'Frequently Asked'),
(9, 'coding', 'Given the root of a binary tree, serialize it into a string and deserialize the string back to the original tree.', 'Hard', 'Use preorder traversal with null markers for empty nodes, or level order traversal using BFS queue.', 'Very High'),
(10, 'coding', 'Find the shortest path in a weighted directed acyclic graph (DAG) with negative weights.', 'Hard', 'Find Topological Order of vertices, initialize distances, then relax edges in topological order. Time complexity O(V + E).', 'Top Frequency');

-- Starter Placement Drives for Medi-Caps University
INSERT IGNORE INTO `placement_drives` (`id`, `company_name`, `role_title`, `package_ctc`, `drive_date`, `registration_deadline`, `eligibility`, `venue_or_link`, `status`) VALUES
(1, 'Tata Consultancy Services', 'Digital & Ninja Software Engineer', '7.5 LPA / 3.6 LPA', DATE_ADD(CURRENT_DATE(), INTERVAL 12 DAY), DATE_ADD(CURRENT_DATE(), INTERVAL 5 DAY), 'B.Tech CS/IT/ECE with 60%+ throughout', 'Medi-Caps Auditorium & TCS iON Portal', 'upcoming'),
(2, 'Infosys', 'Specialist Programmer (SP) & DSE', '9.5 LPA / 6.25 LPA', DATE_ADD(CURRENT_DATE(), INTERVAL 18 DAY), DATE_ADD(CURRENT_DATE(), INTERVAL 9 DAY), 'B.Tech CS/IT with 65%+ and strong DSA', 'Online Assessment via Infosys Springboard', 'upcoming'),
(3, 'Accenture', 'Associate Software Engineer', '4.5 - 6.5 LPA', DATE_ADD(CURRENT_DATE(), INTERVAL 25 DAY), DATE_ADD(CURRENT_DATE(), INTERVAL 15 DAY), 'Open to all Engineering branches with 6.5+ CGPA', 'Campus Placement Cell, Block B', 'upcoming'),
(4, 'Deloitte USI', 'Associate Analyst - Technology', '7.6 LPA', DATE_ADD(CURRENT_DATE(), INTERVAL 32 DAY), DATE_ADD(CURRENT_DATE(), INTERVAL 20 DAY), 'B.Tech CS/IT/ECE with 7.0+ CGPA', 'Virtual Onboarding & Medi-Caps T&P Hall', 'upcoming');

-- Daily Challenge for Today
INSERT IGNORE INTO `daily_challenges` (`id`, `challenge_date`, `dsa_question_id`, `aptitude_question_id`, `title`, `description`, `points`) VALUES
(1, CURRENT_DATE(), 1, 1, 'Day 1 Power Start: Arrays & Time-Work', 'Solve Two Sum and the Time & Work aptitude challenge to maintain your streak!', 30);

