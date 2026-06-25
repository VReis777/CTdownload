import customtkinter as ctk
from downloaders.centralnovel import CentralNovelDownloader

ctk.set_appearance_mode("dark")
ctk.set_default_color_theme("blue")


def baixar():

    status.configure(text="Conectando...")

    try:

        downloader = CentralNovelDownloader(url.get())

        titulo = downloader.get_info()

        status.configure(text=f"Novel: {titulo}")

        capitulos = downloader.get_chapters()

        print(capitulos)

        status.configure(
            text=f"{len(capitulos)} capítulos encontrados"
        )

    except Exception as erro:

        status.configure(text="Erro!")

        print(erro)


app = ctk.CTk()

app.geometry("700x350")

app.title("Novel Downloader")


titulo = ctk.CTkLabel(
    app,
    text="Novel Downloader",
    font=("Arial", 24, "bold")
)

titulo.pack(pady=20)


url = ctk.CTkEntry(
    app,
    width=550,
    placeholder_text="Cole aqui a URL da novel"
)

url.pack(pady=15)


botao = ctk.CTkButton(
    app,
    text="Baixar EPUB",
    command=baixar
)

botao.pack(pady=20)


barra = ctk.CTkProgressBar(
    app,
    width=500
)

barra.set(0)

barra.pack(pady=20)


status = ctk.CTkLabel(
    app,
    text="Aguardando..."
)

status.pack()


app.mainloop()