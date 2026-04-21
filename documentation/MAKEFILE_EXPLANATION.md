# 🏗️ Makefile: The Build System

The `Makefile` is the automation script that handles the compilation of your project. Instead of typing long commands every time, you just type `make`.

---

## 🛠️ Variables & Constants

| Variable | Value / Explanation |
| :--- | :--- |
| `CC = gcc` | The **C Compiler** we are using (GNU Compiler Collection). |
| `CFLAGS = -Wall -Wextra -O2` | **Compiler Flags**: `-Wall` and `-Wextra` show all warnings. `-O2` optimizes the code for speed. |
| `LDFLAGS = -lws2_32 -lwinmm` | **Linker Flags**: `-lws2_32` links the Windows Sockets library. `-lwinmm` is for multimedia (not strictly needed but good for timing). |
| `SRC = src/main.c` | The list of **Source Files** to compile. |
| `OUTPUT = voting_server.exe` | The name of the final **Executable** file. |

---

## 📜 The "Rules" (Targets)

### 1. `all:` (The Default)
```makefile
all: $(OUTPUT)
```
When you run `make`, it tries to build the `OUTPUT` (`voting_server.exe`).

### 2. The Compilation Rule
```makefile
$(OUTPUT): $(SRC)
	$(CC) $(CFLAGS) -o $(OUTPUT) $(SRC) $(LDFLAGS)
```
- **What it does:** It takes `main.c`, runs the `gcc` compiler, and links the necessary Windows libraries.
- **The result:** A standalone `.exe` file that starts your server.

### 3. `setup:` (Environment Prep)
```makefile
setup: data
	@echo {"elections":[], ...} > $(DATA)/elections.json
```
- This rule creates the initial "Database" (JSON files) so the server has a place to store votes and elections.

### 4. `run:` (The One-Step Start)
```makefile
run: $(OUTPUT)
	./$(OUTPUT)
```
- This compiles the code *first* (if needed) and then immediately launches the server.

### 5. `clean:` (The Housekeeper)
```makefile
clean:
	rm -f $(OUTPUT)
```
- Deletes the `.exe` file so you can start from a "fresh" build.

---

## 🚀 How to use it:
1.  **To Build:** Type `make`
2.  **To Run:** Type `make run`
3.  **To Reset:** Type `make clean`
