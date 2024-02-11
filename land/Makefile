.ONESHELL:
build:
	cd site
	hugo
	cd ..
	docker build -t land .
run:
	hugo server --minify --theme pofo --config config.toml -s site/ --disableFastRender
