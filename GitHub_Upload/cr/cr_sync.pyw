import webview

BACKEND = "https://script.google.com/macros/s/AKfycbyIMjaPzzueq8-tEaRpdE_jAeArHUSv2CUK0qZsl_8VQtFJNP8zaI_2CP6wQ-OPtPBx/exec"

webview.create_window("CR Sync", BACKEND + "?page=cr", width=1200, height=800)
webview.start()
