#!/bin/bash
# install node_modules with yarn
echo "Inside about to run yarn."
yum -y install gcc gcc-c++ cairo cairomm-devel cairo-devel pango pango-devel pangomm pangomm-devel libjpeg-turbo-devel giflib-devel
rm -rf node_modules
yarn install --force --production=false;
#sudo localectl
#sudo localectl list-locales
cd node_modules
ls
cd ..
