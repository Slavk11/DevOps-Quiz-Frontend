build:
	release=`git rev-parse HEAD|head -c 10`
	$(eval SHA=$(shell sh -c "git rev-parse HEAD|head -c 6"))
	cp src/config/prodconfig.json src/config/config.json
	npm run build
	cp src/config/local.json src/config/config.json
	docker build -t app:$(SHA) .
	docker tag app:$(SHA) app:latest
	# docker push app:latest

build-staging:
	cp src/config/prodconfig.json src/config/config.json
	npm run build
	cp src/config/local.json src/config/config.json
	docker build -t app-staging .
	# docker push app-staging
