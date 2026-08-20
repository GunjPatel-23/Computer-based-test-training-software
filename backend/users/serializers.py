from rest_framework import serializers
from .models import User, Role, UserPreference


class RoleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Role
        fields = ['id', 'name']


class UserPreferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserPreference
        fields = ['font_size', 'accessibility']


class UserSerializer(serializers.ModelSerializer):
    preference = UserPreferenceSerializer(read_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'phone', 'role', 'must_change_password', 'preference']


class UserCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'first_name', 'last_name', 'phone', 'role', 'password']

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        # Force user to change password on first login
        user.must_change_password = True
        user.save()
        # create default preference
        UserPreference.objects.create(user=user)
        return user


class UserUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'phone', 'role', 'is_active']
        read_only_fields = []
from rest_framework import serializers
from .models import User, Role, UserPreference, ParentStudentMap


class RoleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Role
        fields = ('id', 'name', 'description')


class UserPreferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserPreference
        fields = ('font_size', 'accessibility_options')


class UserSerializer(serializers.ModelSerializer):
    role = RoleSerializer(read_only=True)
    role_id = serializers.PrimaryKeyRelatedField(
        queryset=Role.objects.all(), source='role', write_only=True, required=False
    )
    preference = UserPreferenceSerializer(required=False)

    class Meta:
        model = User
        fields = ('id', 'email', 'full_name', 'phone', 'role', 'role_id', 'is_active', 'must_change_password', 'preference')
        read_only_fields = ('must_change_password',)

    def create(self, validated_data):
        role = validated_data.pop('role', None)
        pref = validated_data.pop('preference', None)
        user = User.objects.create_user(email=validated_data['email'], password=validated_data.get('password', 'ChangeMe123'), **validated_data)
        if role:
            user.role = role
            user.save()
        if pref:
            UserPreference.objects.update_or_create(user=user, defaults=pref)
        return user


class AdminCreateUserSerializer(serializers.ModelSerializer):
    role_id = serializers.PrimaryKeyRelatedField(queryset=Role.objects.all(), source='role')
    default_password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ('email', 'full_name', 'phone', 'role_id', 'default_password')

    def create(self, validated_data):
        pwd = validated_data.pop('default_password')
        user = User.objects.create_user(password=pwd, **validated_data)
        # created by admin so must change password on first login
        user.must_change_password = True
        user.is_active = True
        user.save()
        return user
