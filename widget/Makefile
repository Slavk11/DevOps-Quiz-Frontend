build-staging:
	yarn run build
	$(eval DT=$(shell sh -c "date +%s"))
	@echo DT IS $(DT)
	# sed -i -e 's#app.js#https://storage.yandexcloud.net/appen-staging/app.js?v=$(DT)#g' dist/index.html
	# sed -i -e 's#style.css#https://storage.yandexcloud.net/appen-staging/style.css#g' dist/index.html
	cp dist/app.js ../backend/show/js/app.js
	cp dist/quizloader.js ../backend/show/js/quizloader.js
	# cp dist/green.png ../backend/show/js/green.png
	cp dist/red.png ../backend/show/js/red.png
	# cp dist/arrow-button.png ../backend/show/js/arrow-button.png
	cp dist/quiz-footer-logo.svg ../backend/show/js/quiz-footer-logo.svg
	# cp dist/quiz-footer-logo-white.svg ../backend/show/js/quiz-footer-logo-white.svg
	cp dist/quiz-footer-logo-dark.png ../backend/show/js/quiz-footer-logo-dark.png
	cp dist/loading.gif ../backend/show/js/loading.gif
	cp dist/check.svg ../backend/show/js/check.svg
	cp dist/left-arrow.svg ../backend/show/js/left-arrow.svg
	# cp dist/check-mark.svg ../backend/show/js/check-mark.svg
	cp dist/file.svg ../backend/show/js/file.svg
	cp dist/info.svg ../backend/show/js/info.svg
#	cp dist/phone-call.svg ../backend/show/js/phone-call.svg
	cp dist/enquiz-logo.svg ../backend/show/js/enquiz-logo.svg
	cp dist/next.svg ../backend/show/js/next.svg
	cp dist/style.css ../backend/show/js/style.css
	cp dist/index.html ../backend/show/js/index.html
build:
	yarn run build
	$(eval DT=$(shell sh -c "date +%s"))
	@echo DT IS $(DT)
	# sed -i -e 's#app.js#https://storage.yandexcloud.net/appen/app.js?v=$(DT)#g' dist/index.html
	# sed -i -e 's#style.css#https://storage.yandexcloud.net/appen/style.css#g' dist/index.html
	cp dist/app.js ../backend/show/js/app.js
	cp dist/quizloader.js ../backend/show/js/quizloader.js
	# cp dist/green.png ../backend/show/js/green.png
	cp dist/red.png ../backend/show/js/red.png
	# cp dist/arrow-button.png ../backend/show/js/arrow-button.png
	cp dist/quiz-footer-logo.svg ../backend/show/js/quiz-footer-logo.svg
	# cp dist/quiz-footer-logo-white.svg ../backend/show/js/quiz-footer-logo-white.svg
	cp dist/quiz-footer-logo-dark.png ../backend/show/js/quiz-footer-logo-dark.png
	cp dist/loading.gif ../backend/show/js/loading.gif
	cp dist/check.svg ../backend/show/js/check.svg
	cp dist/left-arrow.svg ../backend/show/js/left-arrow.svg
	# cp dist/check-mark.svg ../backend/show/js/check-mark.svg
	cp dist/file.svg ../backend/show/js/file.svg
	cp dist/info.svg ../backend/show/js/info.svg
#	cp dist/phone-call.svg ../backend/show/js/phone-call.svg
	cp dist/enquiz-logo.svg ../backend/show/js/enquiz-logo.svg
	cp dist/next.svg ../backend/show/js/next.svg
	cp dist/style.css ../backend/show/js/style.css
	cp dist/index.html ../backend/show/js/index.html