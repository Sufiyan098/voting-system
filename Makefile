CC = gcc
CFLAGS = -Wall -Wextra -O2
LDFLAGS = -lws2_32 -lwinmm

SRC = src/main.c src/server.c src/router.c src/api_elections.c src/api_votes.c src/api_audit.c src/storage.c src/cJSON.c
WWW = www
DATA = data
OUTPUT = voting_server.exe

all: $(OUTPUT)

$(OUTPUT): $(SRC)
	$(CC) $(CFLAGS) -o $(OUTPUT) $(SRC) $(LDFLAGS)

data:
	mkdir -p $(DATA)

setup: data
	@echo {"elections":[],"next_election_id":"e_1","next_candidate_id":"c_1"} > $(DATA)/elections.json
	@echo {"votes":[],"next_vote_id":"v_1"} > $(DATA)/votes.json
	@type nul > $(DATA)/audit.log

run: $(OUTPUT)
	./$(OUTPUT)

clean:
	rm -f $(OUTPUT)

.PHONY: all data setup run clean
