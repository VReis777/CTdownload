from abc import ABC, abstractmethod

class BaseDownloader(ABC):

    def __init__(self, url):
        self.url = url

    @abstractmethod
    def get_info(self):
        pass

    @abstractmethod
    def get_chapters(self):
        pass