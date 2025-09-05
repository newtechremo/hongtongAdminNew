#!/bin/bash
# GPG Key update
rpm --import /etc/pki/rpm-gpg/RPM*
# install node
# curl --silent --location https://rpm.nodesource.com/setup_18.x | bash -;

# install yarn
curl --silent --location https://dl.yarnpkg.com/rpm/yarn.repo | tee /etc/yum.repos.d/yarn.repo;
yum -y install yarn;
#echo "$(/opt/elasticbeanstalk/bin/get-config container)"
# install node_modules with yarn
app="$(/opt/elasticbeanstalk/bin/get-config platformconfig -k AppStagingDir)";
cd "${app}";
mkdir "node_modules"
echo "Inside ${app}, about to run yarn."
