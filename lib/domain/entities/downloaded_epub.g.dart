// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'downloaded_epub.dart';

// **************************************************************************
// TypeAdapterGenerator
// **************************************************************************

class DownloadedEpubAdapter extends TypeAdapter<DownloadedEpub> {
  @override
  final int typeId = 0;

  @override
  DownloadedEpub read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return DownloadedEpub(
      id: fields[0] as String,
      title: fields[1] as String,
      author: fields[2] as String?,
      coverUrl: fields[3] as String?,
      filePath: fields[4] as String,
      chapterCount: fields[5] as int,
      downloadDate: fields[6] as DateTime,
      fileSize: fields[7] as int,
      originalUrl: fields[8] as String?,
      readingProgress: fields[9] as double,
      lastPageRead: fields[10] as int?,
    );
  }

  @override
  void write(BinaryWriter writer, DownloadedEpub obj) {
    writer.writeByte(11);
    writer.writeByte(0);
    writer.write(obj.id);
    writer.writeByte(1);
    writer.write(obj.title);
    writer.writeByte(2);
    writer.write(obj.author);
    writer.writeByte(3);
    writer.write(obj.coverUrl);
    writer.writeByte(4);
    writer.write(obj.filePath);
    writer.writeByte(5);
    writer.write(obj.chapterCount);
    writer.writeByte(6);
    writer.write(obj.downloadDate);
    writer.writeByte(7);
    writer.write(obj.fileSize);
    writer.writeByte(8);
    writer.write(obj.originalUrl);
    writer.writeByte(9);
    writer.write(obj.readingProgress);
    writer.writeByte(10);
    writer.write(obj.lastPageRead);
  }

  @override
  int get hashCode => typeId.hashCode;
}
