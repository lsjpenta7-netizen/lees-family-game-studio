# 일섬 안드로이드 앱

웹에 올린 [폰 대전판](../online/)을 전체 화면으로 여는 앱입니다. (Jira KAN-17)

- 게임은 열 때마다 웹에서 새로 받습니다. `ilseom/online`만 고치면 앱을 다시 설치하지 않아도 새 버전이 됩니다.
- 앱 이름, 아이콘, 링크 보내기처럼 앱 자체를 고칠 때만 `AndroidManifest.xml`의 `versionCode`를 올리고 `build.sh`로 다시 만들어 `ilseom/online/ilseom.apk`를 바꿉니다.
- 서명 키와 비밀번호는 이 저장소에 올리지 않습니다. 다른 키로 만들면 덮어 설치가 안 됩니다.
